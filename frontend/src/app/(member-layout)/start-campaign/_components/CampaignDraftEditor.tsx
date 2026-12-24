'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import {
  useCampaignDetail,
  useCampaignGoals,
  useCampaignTeam,
  useCampaignTiers,
} from '@/hooks/useCampaignResources';
import { useCategories } from '@/hooks/useCatalog';
import { collectFieldErrors } from '@/lib/auth/schemas';
import { flattenCategoryTree } from '@/lib/catalog/schemas';
import { AppError } from '@/lib/http/app-error';
import { parseNumericId } from '@/lib/sample-data/campaigns';

import {
  useCampaignItems,
  useCreateCampaignDraft,
  useSubmitCampaignDraft,
  useUpdateCampaignDraft,
} from '../_lib/hooks/useCampaignDraft';
import { campaignBasicsFormSchema } from '../_lib/schemas';
import type { SubmitCheck } from '../_lib/types';
import { campaignLengthDays, isValidLength } from '../_lib/utils';

import BasicsSection from './BasicsSection';
import DraftHeader from './DraftHeader';
import RewardTiersSection from './RewardTiersSection';
import StretchGoalsSection from './StretchGoalsSection';
import SubmitPanel from './SubmitPanel';
import TeamSection from './TeamSection';

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function defaultDeadlineDate(): string {
  return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

interface DraftEditorFormProps {
  campaignId: number | null;
  initialTitle: string;
  initialDescription: string;
  initialCategoryId: number | '';
  initialGoal: string;
  initialDeadline: string;
  initialStatus: string;
  rejectionReason: string | null;
}

function DraftEditorForm({
  campaignId,
  initialTitle,
  initialDescription,
  initialCategoryId,
  initialGoal,
  initialDeadline,
  initialStatus,
  rejectionReason,
}: DraftEditorFormProps) {
  const router = useRouter();
  const { data: categoryTree } = useCategories();
  const categories = flattenCategoryTree(categoryTree ?? []);

  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [categoryId, setCategoryId] = useState<number | ''>(initialCategoryId);
  const [goal, setGoal] = useState(initialGoal);
  const [deadline, setDeadline] = useState(initialDeadline);
  const [submitted, setSubmitted] = useState(initialStatus === 'PENDING_REVIEW');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const createDraft = useCreateCampaignDraft();
  const updateDraft = useUpdateCampaignDraft(campaignId ?? 0);
  const submitDraft = useSubmitCampaignDraft(campaignId ?? 0);

  const { data: items } = useCampaignItems(campaignId);
  const { data: tiers } = useCampaignTiers(campaignId);
  const { data: goals } = useCampaignGoals(campaignId);
  const { data: team } = useCampaignTeam(campaignId);

  const activeCategoryId = categoryId === '' ? (categories[0]?.categoryId ?? '') : categoryId;
  const lengthDays = campaignLengthDays(todayIsoDate(), deadline);
  const goalNum = Number.parseFloat(goal);
  const tierList = tiers ?? [];
  const itemList = items ?? [];
  const goalList = goals ?? [];
  const teamList = team ?? [];

  const locked = submitted || (initialStatus !== 'DRAFT' && initialStatus !== 'REJECTED' && campaignId !== null);

  const checks: SubmitCheck[] = [
    { id: 'draft', ok: campaignId !== null, text: campaignId !== null ? `Draft #${campaignId} saved` : 'Save draft basics first' },
    { id: 'goal', ok: Number.isFinite(goalNum) && goalNum > 0, text: 'Funding goal is greater than zero' },
    { id: 'duration', ok: isValidLength(lengthDays), text: 'Deadline is in the future and at most 60 days' },
    {
      id: 'tiers',
      ok: tierList.length > 0,
      text: tierList.length > 0 ? `${tierList.length} reward tier(s) ready` : 'Add at least 1 deliverable reward tier',
    },
  ];

  function handleSaveDraft() {
    setErrorMessage(null);
    setStatusMessage(null);

    const parsed = campaignBasicsFormSchema.safeParse({
      title,
      description,
      categoryId: typeof activeCategoryId === 'number' ? activeCategoryId : 0,
      fundingGoal: Number.parseFloat(goal),
      deadlineDate: deadline,
    });

    if (!parsed.success) {
      setFieldErrors(collectFieldErrors(parsed.error.issues));
      setErrorMessage('Fix the highlighted fields before saving your draft.');
      return;
    }

    setFieldErrors({});
    const payload = {
      title: parsed.data.title,
      description: parsed.data.description,
      categoryId: parsed.data.categoryId,
      fundingGoal: parsed.data.fundingGoal,
      deadline: `${parsed.data.deadlineDate}T23:59:59Z`,
    };

    if (campaignId === null) {
      createDraft.mutate(payload, {
        onSuccess: (created) => {
          setStatusMessage(`Draft #${created.campaignId} created. Now add reward items and tiers.`);
          router.replace(`${routes.startCampaign}?id=${created.campaignId}`);
        },
        onError: (error) => {
          setErrorMessage(AppError.is(error) ? error.userMessage ?? 'Could not create draft.' : 'Could not create draft.');
        },
      });
    } else {
      updateDraft.mutate(payload, {
        onSuccess: () => {
          setStatusMessage('Draft changes saved.');
        },
        onError: (error) => {
          setErrorMessage(AppError.is(error) ? error.userMessage ?? 'Could not save draft.' : 'Could not save draft.');
        },
      });
    }
  }

  function handleSubmit() {
    if (!campaignId) return;
    setErrorMessage(null);
    setStatusMessage(null);
    submitDraft.mutate(undefined, {
      onSuccess: () => {
        setSubmitted(true);
        setStatusMessage('Submitted for administrator review.');
      },
      onError: (error) => {
        setErrorMessage(
          AppError.is(error)
            ? error.userMessage ?? 'Could not submit campaign. Ensure all tiers are deliverable.'
            : 'Could not submit campaign.',
        );
      },
    });
  }

  return (
    <>
      <DraftHeader status={submitted ? 'pending' : 'draft'} />
      {rejectionReason ? (
        <p role="alert" className="m-0 rounded-xl border border-danger/30 bg-danger-tint px-4 py-3 text-sm font-medium text-danger">
          {`Previous review feedback: ${rejectionReason}`}
        </p>
      ) : null}
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 grow-999 basis-160 flex-col gap-5">
          <BasicsSection
            title={title}
            description={description}
            categoryId={activeCategoryId}
            categories={categories}
            goal={goal}
            deadline={deadline}
            lengthDays={lengthDays}
            fieldErrors={fieldErrors}
            disabled={locked}
            onTitleChange={(value) => {
              setTitle(value);
              if (fieldErrors.title) setFieldErrors((prev) => ({ ...prev, title: '' }));
            }}
            onDescriptionChange={(value) => {
              setDescription(value);
              if (fieldErrors.description) setFieldErrors((prev) => ({ ...prev, description: '' }));
            }}
            onCategoryChange={(value) => {
              setCategoryId(value);
              if (fieldErrors.categoryId) setFieldErrors((prev) => ({ ...prev, categoryId: '' }));
            }}
            onGoalChange={(value) => {
              setGoal(value);
              if (fieldErrors.fundingGoal) setFieldErrors((prev) => ({ ...prev, fundingGoal: '' }));
            }}
            onDeadlineChange={(value) => {
              setDeadline(value);
              if (fieldErrors.deadlineDate) setFieldErrors((prev) => ({ ...prev, deadlineDate: '' }));
            }}
          />
          <RewardTiersSection campaignId={campaignId} items={itemList} tiers={tierList} disabled={locked} />
          <StretchGoalsSection campaignId={campaignId} goals={goalList} disabled={locked} />
          <TeamSection campaignId={campaignId} team={teamList} disabled={locked} />
        </div>
        <SubmitPanel
          checks={checks}
          submitted={submitted}
          isSaving={createDraft.isPending || updateDraft.isPending}
          isSubmitting={submitDraft.isPending}
          statusMessage={statusMessage}
          errorMessage={errorMessage}
          onSaveDraft={handleSaveDraft}
          onSubmit={handleSubmit}
        />
      </div>
    </>
  );
}

/**
 * Campaign draft editor supporting both new drafts (`/start-campaign`) and editing
 * existing DRAFT/REJECTED campaigns (`/start-campaign?id=<campaignId>`).
 */
export default function CampaignDraftEditor() {
  const searchParams = useSearchParams();
  const draftId = parseNumericId(searchParams.get('id') ?? '');

  const { data: me, isLoading: loadingMe } = useMe();
  const { data: existing, isLoading: loadingDraft, error: draftError } = useCampaignDetail(draftId);

  if (loadingMe) {
    return <Card className="py-10 text-center text-sm text-slate">Loading workspace…</Card>;
  }

  if (!me) {
    return (
      <Card className="flex flex-col items-start gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="m-0 font-display text-2xl font-bold">Log in to start a campaign</h1>
          <p className="m-0 text-sm text-slate">
            Create or sign in with a member account to draft reward tiers, stretch goals, and submit a campaign for review.
          </p>
        </div>
        <ButtonLink
          href={routes.loginWithReturn(draftId !== null ? routes.editCampaign(draftId) : routes.startCampaign)}
          size="md"
        >
          Log in
        </ButtonLink>
      </Card>
    );
  }

  if (me.accountType !== 'MEMBER') {
    return (
      <Card className="py-8 text-sm text-slate">
        Administrator accounts cannot start campaigns. Sign in with a member account.
      </Card>
    );
  }

  if (draftId !== null && loadingDraft) {
    return <Card className="py-10 text-center text-sm text-slate">{`Loading draft #${draftId}…`}</Card>;
  }

  if (draftId !== null && draftError) {
    return (
      <Card className="flex flex-col items-start gap-3">
        <p className="m-0 text-sm font-medium text-danger">
          {AppError.is(draftError) ? draftError.userMessage ?? 'Could not load this draft.' : 'Could not load this draft.'}
        </p>
        <ButtonLink href={routes.startCampaign} variant="secondary" size="sm">
          Start a new campaign
        </ButtonLink>
      </Card>
    );
  }

  if (existing) {
    const deadlineIso = existing.deadline ? existing.deadline.slice(0, 10) : defaultDeadlineDate();
    return (
      <DraftEditorForm
        key={`draft-${existing.campaignId}`}
        campaignId={existing.campaignId}
        initialTitle={existing.title}
        initialDescription={existing.description}
        initialCategoryId={existing.categoryId}
        initialGoal={String(existing.fundingGoal)}
        initialDeadline={deadlineIso}
        initialStatus={existing.status}
        rejectionReason={existing.rejectionReason}
      />
    );
  }

  return (
    <DraftEditorForm
      key="draft-new"
      campaignId={null}
      initialTitle=""
      initialDescription=""
      initialCategoryId=""
      initialGoal="5000"
      initialDeadline={defaultDeadlineDate()}
      initialStatus="DRAFT"
      rejectionReason={null}
    />
  );
}

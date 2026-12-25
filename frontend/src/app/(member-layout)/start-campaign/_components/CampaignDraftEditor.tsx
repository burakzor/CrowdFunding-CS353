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
import type { CampaignStatus } from '@/lib/campaigns/schemas';
import { flattenCategoryTree } from '@/lib/catalog/schemas';
import { AppError } from '@/lib/http/app-error';
import { parseNumericId } from '@/lib/sample-data/campaigns';

import {
  useCampaignItems,
  useCreateCampaignDraft,
  useSubmitCampaignDraft,
  useUpdateCampaignDraft,
} from '../_lib/hooks/useCampaignDraft';
import {
  campaignBasicsFormSchema,
  hasAtMostTwoDecimals,
  isDeliveryAfterDeadline,
  MAX_MONEY_AMOUNT,
} from '../_lib/schemas';
import type { SubmitCheck } from '../_lib/types';
import { campaignLengthDays, isValidIsoDate, isValidLength, MAX_CAMPAIGN_DAYS, MIN_CAMPAIGN_DAYS } from '../_lib/utils';

import BasicsSection from './BasicsSection';
import DraftHeader from './DraftHeader';
import RewardTiersSection from './RewardTiersSection';
import StretchGoalsSection from './StretchGoalsSection';
import SubmitPanel from './SubmitPanel';
import TeamSection from './TeamSection';

const BACKEND_FIELD_MAP: Record<string, string> = {
  deadline: 'deadlineDate',
};

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function defaultDeadlineDate(): string {
  return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function parseNumericInput(value: string): number {
  const trimmed = value.trim();
  return trimmed === '' ? Number.NaN : Number(trimmed);
}

function mapBackendFieldErrors(error: unknown): Record<string, string> {
  if (!AppError.is(error) || error.fieldErrors.length === 0) return {};
  const mapped: Record<string, string> = {};
  for (const item of error.fieldErrors) {
    const key = BACKEND_FIELD_MAP[item.field] ?? item.field;
    if (!mapped[key]) {
      mapped[key] = item.message;
    }
  }
  return mapped;
}

interface DraftEditorFormProps {
  campaignId: number | null;
  isOwner: boolean;
  initialTitle: string;
  initialDescription: string;
  initialCategoryId: number | '';
  initialGoal: string;
  initialDeadline: string;
  initialStatus: CampaignStatus;
  rejectionReason: string | null;
  initialStatusMessage: string | null;
  onDraftCreated: (createdId: number) => void;
  onClearCreatedNotice: () => void;
}

function DraftEditorForm({
  campaignId,
  isOwner,
  initialTitle,
  initialDescription,
  initialCategoryId,
  initialGoal,
  initialDeadline,
  initialStatus,
  rejectionReason,
  initialStatusMessage,
  onDraftCreated,
  onClearCreatedNotice,
}: DraftEditorFormProps) {
  const router = useRouter();
  const { data: categoryTree } = useCategories();
  const categories = flattenCategoryTree(categoryTree ?? []);

  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [categoryId, setCategoryId] = useState<number | ''>(initialCategoryId);
  const [goal, setGoal] = useState(initialGoal);
  const [deadline, setDeadline] = useState(initialDeadline);
  const [savedSnapshot, setSavedSnapshot] = useState({
    title: initialTitle,
    description: initialDescription,
    categoryId: initialCategoryId,
    goal: initialGoal,
    deadline: initialDeadline,
  });
  const [submitted, setSubmitted] = useState(initialStatus === 'PENDING_REVIEW');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(initialStatusMessage);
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
  const goalNum = parseNumericInput(goal);
  const tierList = tiers ?? [];
  const itemList = items ?? [];
  const goalList = goals ?? [];
  const teamList = team ?? [];

  const currentStatus: CampaignStatus = submitted ? 'PENDING_REVIEW' : initialStatus;
  const locked = submitted || (initialStatus !== 'DRAFT' && initialStatus !== 'REJECTED' && campaignId !== null);

  const hasUnsavedBasics =
    campaignId !== null &&
    (title !== savedSnapshot.title ||
      description !== savedSnapshot.description ||
      activeCategoryId !== savedSnapshot.categoryId ||
      goal !== savedSnapshot.goal ||
      deadline !== savedSnapshot.deadline);

  const goalValid = Number.isFinite(goalNum) && goalNum > 0 && goalNum <= MAX_MONEY_AMOUNT && hasAtMostTwoDecimals(goalNum);
  const stretchGoalsValid = goalList.length === 0 || (Number.isFinite(goalNum) && goalList.every((g) => g.targetAmount > goalNum));
  const hasPhysicalItems = itemList.some((item) => item.shipping.length > 0);
  const deliveryDatesValid =
    !hasPhysicalItems ||
    (isValidIsoDate(deadline) &&
      itemList.every((item) => item.shipping.every((rule) => isDeliveryAfterDeadline(rule.estimatedDeliveryDate, deadline))));

  const checks: SubmitCheck[] = [
    { id: 'draft', ok: campaignId !== null, text: campaignId !== null ? `Draft #${campaignId} saved` : 'Save draft basics first' },
    { id: 'goal', ok: goalValid, text: 'Funding goal is greater than zero' },
    { id: 'duration', ok: isValidLength(lengthDays), text: `Deadline is ${MIN_CAMPAIGN_DAYS}–${MAX_CAMPAIGN_DAYS} days from today` },
    {
      id: 'tiers',
      ok: tierList.length > 0,
      text: tierList.length > 0 ? `${tierList.length} reward tier(s) ready` : 'Add at least 1 deliverable reward tier',
    },
    ...(goalList.length > 0
      ? [
          {
            id: 'stretch',
            ok: stretchGoalsValid,
            text: stretchGoalsValid
              ? 'All stretch goals exceed the funding goal'
              : 'All stretch goals must be greater than the funding goal',
          },
        ]
      : []),
    ...(hasPhysicalItems
      ? [
          {
            id: 'delivery',
            ok: deliveryDatesValid,
            text: deliveryDatesValid
              ? 'Physical item delivery dates are after the deadline'
              : 'All physical item delivery dates must be after the campaign deadline',
          },
        ]
      : []),
  ];

  function buildValidatedBasicsPayload(invalidMessage: string) {
    const parsed = campaignBasicsFormSchema.safeParse({
      title,
      description,
      categoryId: typeof activeCategoryId === 'number' ? activeCategoryId : 0,
      fundingGoal: parseNumericInput(goal),
      deadlineDate: deadline,
    });

    if (!parsed.success) {
      setFieldErrors(collectFieldErrors(parsed.error.issues));
      setErrorMessage(invalidMessage);
      return null;
    }

    setFieldErrors({});
    return {
      title: parsed.data.title,
      description: parsed.data.description,
      categoryId: parsed.data.categoryId,
      fundingGoal: parsed.data.fundingGoal,
      deadline: `${parsed.data.deadlineDate}T23:59:59Z`,
    };
  }

  function applyDraftError(error: unknown, fallback: string) {
    const backendFields = mapBackendFieldErrors(error);
    if (Object.keys(backendFields).length > 0) {
      setFieldErrors(backendFields);
    }
    setErrorMessage(AppError.is(error) ? error.userMessage ?? fallback : fallback);
  }

  function handleSaveDraft() {
    if (locked) return;
    setErrorMessage(null);
    setStatusMessage(null);
    onClearCreatedNotice();

    const payload = buildValidatedBasicsPayload('Fix the highlighted fields before saving your draft.');
    if (!payload) return;

    if (campaignId === null) {
      createDraft.mutate(payload, {
        onSuccess: (created) => {
          onDraftCreated(created.campaignId);
          setStatusMessage(`Draft #${created.campaignId} created. Now add reward items and tiers.`);
          router.replace(`${routes.startCampaign}?id=${created.campaignId}`);
        },
        onError: (error) => {
          applyDraftError(error, 'Could not create draft.');
        },
      });
    } else {
      updateDraft.mutate(payload, {
        onSuccess: () => {
          setSavedSnapshot({
            title,
            description,
            categoryId: activeCategoryId,
            goal,
            deadline,
          });
          setStatusMessage('Draft changes saved.');
        },
        onError: (error) => {
          applyDraftError(error, 'Could not save draft.');
        },
      });
    }
  }

  async function handleSubmit() {
    if (!campaignId || locked) return;
    setErrorMessage(null);
    setStatusMessage(null);
    onClearCreatedNotice();

    if (hasUnsavedBasics) {
      const payload = buildValidatedBasicsPayload('Fix the highlighted fields before submitting your campaign.');
      if (!payload) return;

      try {
        await updateDraft.mutateAsync(payload);
        setSavedSnapshot({
          title,
          description,
          categoryId: activeCategoryId,
          goal,
          deadline,
        });
      } catch (error) {
        applyDraftError(error, 'Could not save draft changes before submitting.');
        return;
      }
    }

    submitDraft.mutate(undefined, {
      onSuccess: () => {
        setSubmitted(true);
        setStatusMessage('Submitted for administrator review.');
      },
      onError: (error) => {
        applyDraftError(error, 'Could not submit campaign. Ensure all tiers are deliverable.');
      },
    });
  }

  return (
    <>
      <DraftHeader status={currentStatus} />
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
          <RewardTiersSection
            campaignId={campaignId}
            campaignDeadline={deadline}
            items={itemList}
            tiers={tierList}
            disabled={locked}
          />
          <StretchGoalsSection
            campaignId={campaignId}
            fundingGoal={Number.isFinite(goalNum) ? goalNum : 0}
            goals={goalList}
            disabled={locked}
          />
          <TeamSection campaignId={campaignId} team={teamList} isOwner={isOwner} disabled={locked} />
        </div>
        <SubmitPanel
          checks={checks}
          status={currentStatus}
          locked={locked}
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
  const [createdNotice, setCreatedNotice] = useState<{ campaignId: number; message: string } | null>(null);

  const { data: me, isLoading: loadingMe } = useMe();
  const memberDraftId = me?.accountType === 'MEMBER' ? draftId : null;
  const { data: existing, isLoading: loadingDraft, error: draftError } = useCampaignDetail(memberDraftId);
  const isExistingOwner = existing !== undefined && me !== undefined && me !== null && me.userId === existing.creatorId;
  const { data: existingTeam, isLoading: loadingTeam } = useCampaignTeam(
    existing && !isExistingOwner ? existing.campaignId : null,
  );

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
      <Card className="flex flex-col items-start gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="m-0 font-display text-2xl font-bold">Member account required</h1>
          <p className="m-0 text-sm text-slate">
            Administrator accounts cannot start campaigns. Sign in with a member account.
          </p>
        </div>
        <ButtonLink href={routes.adminReview} variant="secondary" size="md">
          Go to admin review
        </ButtonLink>
      </Card>
    );
  }

  if (draftId !== null && loadingDraft) {
    return <Card className="py-10 text-center text-sm text-slate">{`Loading draft #${draftId}…`}</Card>;
  }

  if (draftId !== null && draftError) {
    return (
      <Card className="flex flex-col items-start gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="m-0 font-display text-2xl font-bold">Could not load campaign draft</h1>
          <p role="alert" className="m-0 text-sm font-medium text-danger">
            {AppError.is(draftError) ? draftError.userMessage ?? 'Could not load this draft.' : 'Could not load this draft.'}
          </p>
        </div>
        <ButtonLink href={routes.startCampaign} variant="secondary" size="sm">
          Start a new campaign
        </ButtonLink>
      </Card>
    );
  }

  if (existing) {
    if (!isExistingOwner && loadingTeam) {
      return <Card className="py-10 text-center text-sm text-slate">{`Loading draft #${existing.campaignId}…`}</Card>;
    }

    const isAcceptedManager =
      existingTeam?.some((member) => member.userId === me.userId && member.role === 'MANAGER') ?? false;

    if (!isExistingOwner && !isAcceptedManager) {
      return (
        <Card className="flex flex-col items-start gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="m-0 font-display text-2xl font-bold">You don&apos;t have permission to edit this campaign</h1>
            <p className="m-0 text-sm text-slate">
              Only the campaign owner or an accepted team manager can edit this campaign.
            </p>
          </div>
          <ButtonLink href={routes.myCampaigns} variant="secondary" size="md">
            Go to my campaigns
          </ButtonLink>
        </Card>
      );
    }

    const deadlineIso = existing.deadline ? existing.deadline.slice(0, 10) : defaultDeadlineDate();
    const persistedNotice =
      createdNotice && createdNotice.campaignId === existing.campaignId ? createdNotice.message : null;

    return (
      <DraftEditorForm
        key={`draft-${existing.campaignId}`}
        campaignId={existing.campaignId}
        isOwner={isExistingOwner}
        initialTitle={existing.title}
        initialDescription={existing.description}
        initialCategoryId={existing.categoryId}
        initialGoal={String(existing.fundingGoal)}
        initialDeadline={deadlineIso}
        initialStatus={existing.status}
        rejectionReason={existing.rejectionReason}
        initialStatusMessage={persistedNotice}
        onDraftCreated={(createdId) =>
          setCreatedNotice({
            campaignId: createdId,
            message: `Draft #${createdId} created. Now add reward items and tiers.`,
          })
        }
        onClearCreatedNotice={() => setCreatedNotice(null)}
      />
    );
  }

  return (
    <DraftEditorForm
      key="draft-new"
      campaignId={null}
      isOwner
      initialTitle=""
      initialDescription=""
      initialCategoryId=""
      initialGoal="5000"
      initialDeadline={defaultDeadlineDate()}
      initialStatus="DRAFT"
      rejectionReason={null}
      initialStatusMessage={null}
      onDraftCreated={(createdId) =>
        setCreatedNotice({
          campaignId: createdId,
          message: `Draft #${createdId} created. Now add reward items and tiers.`,
        })
      }
      onClearCreatedNotice={() => setCreatedNotice(null)}
    />
  );
}

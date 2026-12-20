'use client';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';

import { useSurveyAnswers } from '../_lib/hooks/useCreatorDashboard';

interface SurveyAnswersPanelProps {
  campaignId: number;
  tierNo: number;
  surveyNo: number;
  title: string;
}

/** Every backer's answers to one survey, one row per backer. */
export default function SurveyAnswersPanel({ campaignId, tierNo, surveyNo, title }: SurveyAnswersPanelProps) {
  const { data, isPending, isError, error, refetch } = useSurveyAnswers(campaignId, tierNo, surveyNo);

  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-mist p-4">
      <strong className="text-ui">{`Answers · ${title}`}</strong>
      {isError ? (
        <QueryErrorMessage key="error" error={error} subject="the answers" onRetry={() => void refetch()} />
      ) : null}
      {isPending ? (
        <p key="loading" className="m-0 text-sm text-slate">
          Loading answers…
        </p>
      ) : null}
      {data && data.backers.length === 0 ? (
        <p key="empty" className="m-0 text-sm text-slate">
          No backer has answered yet.
        </p>
      ) : null}
      {data && data.backers.length > 0 ? (
        <div key="table" className="overflow-x-auto rounded-field bg-surface">
          <Table className="min-w-130">
            <thead>
              <tr>
                <TableHeaderCell>Backer</TableHeaderCell>
                {data.questions.map((question) => (
                  <TableHeaderCell key={question.questionNo}>{question.text}</TableHeaderCell>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.backers.map((backer) => (
                <tr key={backer.backerId}>
                  <TableCell className="font-semibold">{backer.backerName}</TableCell>
                  {data.questions.map((question) => (
                    <TableCell key={question.questionNo} className="text-body">
                      {backer.answers.find((a) => a.questionNo === question.questionNo)?.answer ?? '—'}
                    </TableCell>
                  ))}
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : null}
    </div>
  );
}

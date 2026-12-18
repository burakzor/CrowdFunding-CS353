import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';

import type { BackerSurvey } from '../_lib/types';

interface SurveysTableProps {
  surveys: BackerSurvey[];
}

export default function SurveysTable({ surveys }: SurveysTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table className="min-w-130">
        <thead>
          <tr>
            <TableHeaderCell>Survey</TableHeaderCell>
            <TableHeaderCell>Reward tier</TableHeaderCell>
            <TableHeaderCell>Questions</TableHeaderCell>
            <TableHeaderCell>Due</TableHeaderCell>
            <TableHeaderCell>Answered</TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {surveys.map((survey) => (
            <tr key={survey.id}>
              <TableCell className="font-semibold">{survey.title}</TableCell>
              <TableCell>{survey.rewardTier}</TableCell>
              <TableCell>{String(survey.questions)}</TableCell>
              <TableCell>{survey.due}</TableCell>
              <TableCell>{`${survey.answered} of ${survey.recipients}`}</TableCell>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

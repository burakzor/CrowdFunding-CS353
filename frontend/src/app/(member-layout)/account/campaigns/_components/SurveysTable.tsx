import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';
import { formatShortDate } from '@/lib/format';

import type { Survey } from '../_lib/schemas';

interface SurveysTableProps {
  surveys: Survey[];
  /** The survey whose answers are open below the table. */
  viewing: Survey | null;
  onView: (survey: Survey) => void;
}

export default function SurveysTable({ surveys, viewing, onView }: SurveysTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table className="min-w-150">
        <thead>
          <tr>
            <TableHeaderCell>Survey</TableHeaderCell>
            <TableHeaderCell>Reward tier</TableHeaderCell>
            <TableHeaderCell>Questions</TableHeaderCell>
            <TableHeaderCell>Due</TableHeaderCell>
            <TableHeaderCell>Answered</TableHeaderCell>
            <TableHeaderCell>
              <span className="sr-only">Answers</span>
            </TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {surveys.map((survey) => {
            const open = viewing?.tierNo === survey.tierNo && viewing.surveyNo === survey.surveyNo;
            return (
              <tr key={`${survey.tierNo}-${survey.surveyNo}`}>
                <TableCell className="font-semibold">{survey.title}</TableCell>
                <TableCell>{survey.tierTitle}</TableCell>
                <TableCell>{String(survey.questionCount)}</TableCell>
                <TableCell>{formatShortDate(survey.dueDate)}</TableCell>
                <TableCell>{`${survey.answeredCount} of ${survey.recipientCount}`}</TableCell>
                <TableCell className="text-right">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => onView(survey)}
                    className="min-h-8 cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-primary hover:text-primary-dark"
                  >
                    {open ? 'Hide answers' : 'View answers'}
                  </button>
                </TableCell>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}

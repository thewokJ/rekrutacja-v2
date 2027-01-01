import { studyLabels, type Stage } from '../lib/studyPresets';
import { formatPln } from '../lib/salaryCalculator';

type Example = { amount: number; description: string };
export function StudyPresets({
  student,
  graduate,
  note,
  apply,
}: {
  student: Example;
  graduate: Example;
  note: string;
  apply: (stage: Stage) => void;
}) {
  return (
    <fieldset className="study-pay">
      <legend>Studia · przykładowe netto miesięcznie</legend>
      <div>
        {(['student', 'graduate'] as const).map((stage) => {
          const example = stage === 'student' ? student : graduate;
          return (
            <button
              key={stage}
              type="button"
              className="pay-btn"
              onClick={(e) => {
                apply(stage);
                if (window.innerWidth < 850)
                  e.currentTarget
                    .closest('.pay-layout')
                    ?.scrollIntoView({ block: 'start' });
              }}
            >
              <b>{studyLabels[stage]}</b>
              <strong>{formatPln(example.amount)}</strong>
              <span>{example.description}</span>
            </button>
          );
        })}
      </div>
      <small>
        {note} Sam dyplom nie gwarantuje awansu. Ulga dla młodych zależy od
        wieku. Wybór zastąpi bieżące ustawienia płac tego profilu.
      </small>
    </fieldset>
  );
}

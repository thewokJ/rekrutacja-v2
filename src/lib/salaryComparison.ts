import { housingCounty } from '../data/housing';
import type { SalaryFormState, Force } from '../data/salaryTables';

export type Comparison = NonNullable<SalaryFormState['comparison']>;

export function comparisonSettings(form: SalaryFormState): Comparison {
  const first = form.benefits?.sg;
  return (
    form.comparison ?? {
      county: housingCounty(first?.county, form.housingAllowance || undefined),
      young: first?.young ?? form.under26,
      years: first?.years ?? form.yearsOfService,
    }
  );
}

// Project the comparison onto each calculation without changing individual profiles.
export function comparisonForm(form: SalaryFormState): SalaryFormState {
  const { amounts, ...shared } = comparisonSettings(form);
  function benefits(service: Force) {
    const b = form.benefits?.[service];
    const overrides = { ...b?.overrides };
    if (amounts?.[service] !== undefined) overrides.home = amounts[service];
    else if (
      housingCounty(b?.county, form.housingAllowance || undefined) !==
      shared.county
    )
      delete overrides.home;
    return { ...b, ...shared, overrides };
  }
  const sop = form.agencies?.sop;
  const home =
    amounts?.sop ??
    (housingCounty(sop?.county, sop?.home) === shared.county
      ? sop?.home
      : undefined);
  return {
    ...form,
    benefits: { sg: benefits('sg'), pol: benefits('pol') },
    agencies: { sop: { ...sop, ...shared, home } },
  };
}

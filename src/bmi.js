export const GUIDES = {
  who: {
    label: 'International (WHO)',
    ranges: [
      { name: 'Underweight', from: 0, to: 18.5, tone: 'under' },
      { name: 'Healthy weight', from: 18.5, to: 25, tone: 'healthy' },
      { name: 'Overweight', from: 25, to: 30, tone: 'over' },
      { name: 'Obesity', from: 30, to: Infinity, tone: 'obese' },
    ],
  },
  indian: {
    label: 'Asian Indian',
    ranges: [
      { name: 'Underweight', from: 0, to: 18, tone: 'under' },
      { name: 'Healthy weight', from: 18, to: 23, tone: 'healthy' },
      { name: 'Overweight', from: 23, to: 25, tone: 'over' },
      { name: 'Obesity', from: 25, to: Infinity, tone: 'obese' },
    ],
  },
};

export const LIMITS = { cm: [120, 220], kg: [30, 200] };

export const LB_PER_KG = 2.2046226218;
export const CM_PER_IN = 2.54;

// Rounded to one decimal first, so the category always matches the number on screen.
export const bmiOf = (kg, cm) => Math.round((kg / (cm / 100) ** 2) * 10) / 10;

export const rangeOf = (bmi, guide) => GUIDES[guide].ranges.find((r) => bmi >= r.from && bmi < r.to);

export const weightAt = (bmi, cm) => bmi * (cm / 100) ** 2;

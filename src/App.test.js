import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { bmiOf, rangeOf } from './bmi';

beforeEach(() => localStorage.clear());

test.each([
  [18.4, 'Underweight', 'Healthy weight'],
  [18.5, 'Healthy weight', 'Healthy weight'],
  [22, 'Healthy weight', 'Healthy weight'],
  [23, 'Healthy weight', 'Overweight'],
  [24.9, 'Healthy weight', 'Overweight'],
  [25, 'Overweight', 'Obesity'],
  [30, 'Obesity', 'Obesity'],
])('BMI %s is %s (WHO) and %s (Asian Indian)', (bmi, who, indian) => {
  expect(rangeOf(bmi, 'who').name).toBe(who);
  expect(rangeOf(bmi, 'indian').name).toBe(indian);
});

test('BMI is weight over height squared', () => {
  expect(bmiOf(65, 170)).toBe(22.5);
  expect(bmiOf(90, 170)).toBe(31.1);
});

test('typing a weight updates the result, and Reset brings it back', () => {
  render(<App />);
  expect(screen.getByRole('status')).toHaveTextContent('22.5Healthy weight');
  fireEvent.change(screen.getByLabelText('Weight in kilograms'), { target: { value: '90' } });
  expect(screen.getByRole('status')).toHaveTextContent('31.1Obesity');
  fireEvent.blur(screen.getByLabelText('Weight in kilograms'));
  fireEvent.click(screen.getByText('Reset'));
  expect(screen.getByRole('status')).toHaveTextContent('22.5Healthy weight');
});

test('changing units keeps the same person', () => {
  render(<App />);
  fireEvent.click(screen.getByLabelText('ft, lb'));
  expect(screen.getByLabelText('Height, feet')).toHaveValue('5');
  expect(screen.getByLabelText('Height, inches')).toHaveValue('7');
  expect(screen.getByLabelText('Weight in pounds')).toHaveValue('143');
  expect(screen.getByRole('status')).toHaveTextContent('22.5');
});

test('a value out of range is not used', () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Height in centimetres'), { target: { value: '17' } });
  expect(screen.getByRole('status')).toHaveTextContent('22.5');
  expect(screen.getByLabelText('Height in centimetres')).toHaveAttribute('aria-invalid', 'true');
});

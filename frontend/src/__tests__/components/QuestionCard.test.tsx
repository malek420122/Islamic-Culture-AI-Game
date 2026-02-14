import React from 'react';
import { render } from '@testing-library/react-native';
import QuestionCard from '../../components/QuestionCard';

const mockQuestion = {
  question: 'What is the holy book of Islam?',
  options: [
    { id: 'a', text: 'Torah', isCorrect: false },
    { id: 'b', text: 'Bible', isCorrect: false },
    { id: 'c', text: 'Quran', isCorrect: true },
    { id: 'd', text: 'Vedas', isCorrect: false },
  ],
  selectedAnswer: null,
  onSelectAnswer: jest.fn(),
  showFeedback: false,
};

describe('QuestionCard', () => {
  it('renders without crashing', () => {
    const { getByText } = render(<QuestionCard {...mockQuestion} />);
    expect(getByText('What is the holy book of Islam?')).toBeTruthy();
  });

  it('renders all options', () => {
    const { getByText } = render(<QuestionCard {...mockQuestion} />);
    expect(getByText('Torah')).toBeTruthy();
    expect(getByText('Bible')).toBeTruthy();
    expect(getByText('Quran')).toBeTruthy();
    expect(getByText('Vedas')).toBeTruthy();
  });

  it('renders with selected answer', () => {
    const { getByText } = render(
      <QuestionCard {...mockQuestion} selectedAnswer="c" />
    );
    expect(getByText('Quran')).toBeTruthy();
  });

  it('renders with feedback showing correct answer', () => {
    const { getByText } = render(
      <QuestionCard {...mockQuestion} selectedAnswer="c" showFeedback={true} />
    );
    expect(getByText('Quran')).toBeTruthy();
  });
});

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Question } from '../../types';
import api from '../../services/api';

interface QuestionsState {
  questions: Question[];
  categories: string[];
  isLoading: boolean;
  error: string | null;
}

const initialState: QuestionsState = {
  questions: [],
  categories: [],
  isLoading: false,
  error: null,
};

export const fetchQuestions = createAsyncThunk(
  'questions/fetchQuestions',
  async (
    { category, difficulty, language }: { category: string; difficulty: string; language: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.generateQuestions(category, difficulty, language);
      return response as Question[];
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch questions';
      return rejectWithValue(message);
    }
  }
);

const questionsSlice = createSlice({
  name: 'questions',
  initialState,
  reducers: {
    setQuestions: (state, action: PayloadAction<Question[]>) => {
      state.questions = action.payload;
    },
    addQuestions: (state, action: PayloadAction<Question[]>) => {
      state.questions = [...state.questions, ...action.payload];
    },
    setCategories: (state, action: PayloadAction<string[]>) => {
      state.categories = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuestions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchQuestions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.questions = action.payload;
      })
      .addCase(fetchQuestions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setQuestions, addQuestions, setCategories } = questionsSlice.actions;
export default questionsSlice.reducer;

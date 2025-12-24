
export interface PromptResult {
  engineeredPrompt: string;
  analysis: string;
  tips: string[];
  sources?: { web?: { uri: string; title: string } }[];
}

export enum PromptCategory {
  CREATIVE = 'خلاقانه',
  TECHNICAL = 'فنی و مهندسی',
  ACADEMIC = 'دانشگاهی',
  BUSINESS = 'تجاری',
  CODING = 'برنامه‌نویسی',
  IMAGE = 'تصویرسازی'
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  input: string;
  output: PromptResult;
  category: PromptCategory;
}

export type Rule = {
  id: string;
  description: string;
  test(password: string): boolean;
};

export type CheckResult = {
  passed: boolean;
  failedRuleIds: string[];
};

export type DailySamples = {
  pass: string[];
  fail: string[];
};

export type DailyCard = {
  id: string;
  description: string;
};

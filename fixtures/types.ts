import type { TestData } from '@data/data';

export type ScenarioState = {
  selectedData?: TestData;
  apiResult?: { status: number; body: unknown };
};
# Suggested content schema

```ts
type ModelStatus = "illustrative" | "qualitative" | "quantitative";
type ReviewStatus = "draft" | "source_checked" | "expert_reviewed";

interface SourceRef {
  title: string;
  publisher: string;
  urlOrId: string;
  accessedAt: string;
  supports: string[];
}
interface Concept {
  id: string;
  title: string;
  summary: string;
  level: "organism" | "cell" | "organelle" | "molecule" | "process";
  category: string;
  explanation: string;
  keyTerms: string[];
  relatedConceptIds: string[];
  modelStatus: ModelStatus;
  assumptions: string[];
  limitations: string[];
  sources: SourceRef[];
  reviewStatus: ReviewStatus;
  lastReviewed: string;
}
interface SimulationMetadata {
  id: string;
  fidelity: ModelStatus;
  variables: { name: string; unit: string; min?: number; max?: number; default: number }[];
  updateRuleSummary: string;
  outputs: string[];
  validationNotes: string[];
}
```

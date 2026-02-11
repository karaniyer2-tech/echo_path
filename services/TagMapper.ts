
import { ContextLabel, SemanticTag } from '../types';

export const mapLabelToTags = (label: ContextLabel): SemanticTag[] => {
  switch (label) {
    case ContextLabel.GROCERY:
      return [SemanticTag.FOOD, SemanticTag.RETAIL];
    case ContextLabel.LIBRARY:
      return [SemanticTag.QUIET];
    case ContextLabel.STREET:
      return [SemanticTag.ATTENTION, SemanticTag.TRANSITION];
    case ContextLabel.CLINIC:
      return [SemanticTag.MEDICAL, SemanticTag.QUIET];
    case ContextLabel.OFFICE:
      return [SemanticTag.QUIET];
    default:
      return [];
  }
};

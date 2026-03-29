import type { Annotation } from '../models/annotation.model';

export function rangesOverlap(
  firstStart: number,
  firstEnd: number,
  secondStart: number,
  secondEnd: number,
): boolean {
  return firstStart < secondEnd && secondStart < firstEnd;
}

export interface AnnotatedSegment {
  text: string;
  annotation: Annotation | null;
}

export function buildAnnotatedSegments(
  articleBody: string,
  annotations: Annotation[],
): AnnotatedSegment[] {
  const validAnnotations = annotations
    .filter((annotation) => isValidAnnotationRange(annotation, articleBody.length))
    .sort((left, right) => left.startIndex - right.startIndex);

  const nonOverlappingAnnotations: Annotation[] = [];

  for (const candidateAnnotation of validAnnotations) {
    const overlapsExistingAnnotation = nonOverlappingAnnotations.some(
      (existingAnnotation) =>
        rangesOverlap(
          existingAnnotation.startIndex,
          existingAnnotation.endIndex,
          candidateAnnotation.startIndex,
          candidateAnnotation.endIndex,
        ),
    );

    if (!overlapsExistingAnnotation) {
      nonOverlappingAnnotations.push(candidateAnnotation);
    }
  }

  const segmentBoundaries = new Set<number>([0, articleBody.length]);

  for (const annotation of nonOverlappingAnnotations) {
    segmentBoundaries.add(annotation.startIndex);
    segmentBoundaries.add(annotation.endIndex);
  }

  const sortedBoundaries = [...segmentBoundaries].sort((left, right) => left - right);
  const segments: AnnotatedSegment[] = [];

  for (let boundaryIndex = 0; boundaryIndex < sortedBoundaries.length - 1; boundaryIndex++) {
    const segmentStartIndex = sortedBoundaries[boundaryIndex];
    const segmentEndIndex = sortedBoundaries[boundaryIndex + 1];

    const coveringAnnotation =
      nonOverlappingAnnotations.find(
        (annotation) =>
          annotation.startIndex <= segmentStartIndex &&
          annotation.endIndex >= segmentEndIndex,
      ) ?? null;

    segments.push({
      text: articleBody.slice(segmentStartIndex, segmentEndIndex),
      annotation: coveringAnnotation,
    });
  }

  return segments;
}

export function selectionOverlapsAnnotations(
  selectionStartIndex: number,
  selectionEndIndex: number,
  annotations: Annotation[],
): boolean {
  return annotations.some((annotation) =>
    rangesOverlap(
      annotation.startIndex,
      annotation.endIndex,
      selectionStartIndex,
      selectionEndIndex,
    ),
  );
}

function isValidAnnotationRange(
  annotation: Annotation,
  articleBodyLength: number,
): boolean {
  return (
    annotation.startIndex >= 0 &&
    annotation.endIndex <= articleBodyLength &&
    annotation.startIndex < annotation.endIndex
  );
}
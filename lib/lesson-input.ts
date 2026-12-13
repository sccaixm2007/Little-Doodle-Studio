// Explicitly explain a known unsupported request before any provider call.
// The model prompt remains responsible for broader checks.
export const needsOriginalSubject = (idea: string) =>
  /皮卡丘|皮卡秋|皮卡邱|pikachu|ピカチュウ/i.test(
    idea.normalize("NFKC").replace(/\s+/g, ""),
  );
export const mentionsSkateboard = (idea: string) =>
  /滑板(?!车|車)|skateboard|スケートボード/i.test(idea);

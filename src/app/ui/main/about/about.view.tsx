export const AboutView = (): JSX.Element => {
  return (
    <div className="mx-auto w-full max-w-[640px] px-6 py-12">
      <h1 className="font-primary-black text-3xl text-font">
        About Jira Clone
      </h1>
      <p className="mt-4 font-primary-light text-lg text-font-subtle">
        Jira Clone is a simplified project manager built for practicing Clean
        Architecture, server-side rendering and a fully semantic design system.
        Create projects, move issues across the board and discuss them in the
        comments, and every change is streamed to the other tabs watching the
        same board.
      </p>
    </div>
  );
};

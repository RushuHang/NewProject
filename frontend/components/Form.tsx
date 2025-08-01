export default function Form({children,formHandler}: {children: React.ReactNode, formHandler: (e: React.FormEvent<HTMLFormElement>) => Promise<void>}) {
  return (
    <form className="space-y-4" onSubmit={formHandler}>
      {children}
    </form>
  );
}

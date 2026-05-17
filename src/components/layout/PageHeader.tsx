interface PageHeaderProps {
  command: string;
  title: string;
  description: string;
}

export function PageHeader({ command, title, description }: PageHeaderProps) {
  return (
    <header className="mb-6">
      <p className="font-mono text-xs text-pink-300/40 mb-2">
        <span className="text-pink-400">$</span> {command}
      </p>
      <h1 className="text-2xl font-bold text-white font-mono">{title}</h1>
      <p className="text-pink-200/40 font-mono text-sm mt-1">{description}</p>
    </header>
  );
}

interface Props {
  message: string;
}

export default function EmptyState({ message }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center mb-4">
        <span className="text-2xl">📝</span>
      </div>
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}

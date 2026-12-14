import Button from './Button.jsx';

export default function AlertaErro({ mensagem, onTentar }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <span>{mensagem}</span>
      {onTentar ? (
        <Button variante="secundario" onClick={onTentar}>
          Tentar novamente
        </Button>
      ) : null}
    </div>
  );
}

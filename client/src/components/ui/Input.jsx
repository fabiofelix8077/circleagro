import { CLASSE_CAMPO } from '../../utils/constants.js';

// Campo com rótulo e mensagem de erro ligados por aria. `as` escolhe input, select ou textarea.
export default function Input({ id, label, erro, as = 'input', className = '', children, ...props }) {
  const Elemento = as;
  const idErro = `${id}-erro`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <Elemento
        id={id}
        aria-invalid={erro ? 'true' : undefined}
        aria-describedby={erro ? idErro : undefined}
        className={`${CLASSE_CAMPO} ${erro ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''} ${className}`}
        {...props}
      >
        {children}
      </Elemento>
      {erro ? (
        <p id={idErro} className="text-sm text-red-600">
          {erro}
        </p>
      ) : null}
    </div>
  );
}

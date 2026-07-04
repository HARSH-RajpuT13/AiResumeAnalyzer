export function Button({ className = '', variant = 'primary', ...props }) {
  return <button className={`ui-button ${variant} ${className}`} {...props} />
}

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const SearchInput = ({ value, onChange }: SearchInputProps) => {
  return (
    <div className="search-input">
      <span className="search-input__icon">🔍</span>
      <input
        className="search-input__field"
        type="search"
        placeholder="Поиск по чатам"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
};


import type { ChangeEvent } from "react";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const SearchInput = ({ value, onChange }: SearchInputProps) => {
  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return (
    <div className="search-input">
      <span className="search-input__icon">🔍</span>
      <input
        className="search-input__field"
        type="search"
        placeholder="Поиск по чатам"
        value={value}
        onChange={handleInputChange}
      />
    </div>
  );
};


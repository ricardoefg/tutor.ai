interface GradeSelectorProps {
  selectedGrade: 7 | 8 | 9;
  onSelect: (grade: 7 | 8 | 9) => void;
  disabled?: boolean;
}

export function GradeSelector({
  selectedGrade,
  onSelect,
  disabled = false,
}: GradeSelectorProps) {
  const grades: Array<{ value: 7 | 8 | 9; label: string }> = [
    { value: 7, label: '7.º ano' },
    { value: 8, label: '8.º ano' },
    { value: 9, label: '9.º ano' },
  ];

  return (
    <div className="flex gap-2">
      {grades.map((grade) => (
        <button
          key={grade.value}
          onClick={() => onSelect(grade.value)}
          disabled={disabled}
          className={`px-4 py-2 rounded-lg font-medium transition-all duration-200
            ${
              selectedGrade === grade.value
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          {grade.label}
        </button>
      ))}
    </div>
  );
}

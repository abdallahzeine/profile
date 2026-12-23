import { icons } from '../lib/icons';

const SkillChip = ({ skill }) => {
  const SkillIcon = icons[skill.icon];
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-rule bg-base-100 px-3 py-2 text-sm font-medium text-base-content/80">
      <span className="text-base"><SkillIcon className={skill.className} /></span>
      <span>{skill.name}</span>
    </span>
  );
};

export default SkillChip;

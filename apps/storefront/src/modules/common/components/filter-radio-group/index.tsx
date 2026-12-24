import { EllipseMiniSolid } from "@medusajs/icons"
import { RadioGroup, clx } from "@modules/common/components/ui"

type FilterRadioGroupProps = {
  title: string
  items: {
    value: string
    label: string
  }[]
  value: string
  handleChange: (value: string) => void
  "data-testid"?: string
}

const FilterRadioGroup = ({
  title: _title,
  items,
  value,
  handleChange,
  "data-testid": dataTestId,
}: FilterRadioGroupProps) => {
  return (
    <RadioGroup data-testid={dataTestId} className="flex flex-col gap-y-1">
      {items?.map((i) => (
        <div
          key={i.value}
          className={clx("flex gap-x-2 items-center", {
            "ml-[-18px]": i.value === value,
          })}
        >
          {i.value === value && (
            <EllipseMiniSolid className="text-ooncraft-bark flex-none" />
          )}
          <RadioGroup.Item
            checked={i.value === value}
            onChange={() => handleChange(i.value)}
            className="hidden peer"
            id={i.value}
            value={i.value}
          />
          <label
            htmlFor={i.value}
            className={clx(
              "text-xs cursor-pointer transition-colors duration-150 select-none",
              i.value === value
                ? "text-ooncraft-bark font-semibold"
                : "text-ooncraft-stone hover:text-ooncraft-bark"
            )}
            data-testid="radio-label"
            data-active={i.value === value}
          >
            {i.label}
          </label>
        </div>
      ))}
    </RadioGroup>
  )
}

export default FilterRadioGroup

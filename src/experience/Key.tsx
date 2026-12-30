import type { ComponentProps } from "react";

type Props = ComponentProps<"button"> & { primary?: boolean };

export function Key({ primary, ...props }: Props) {
    return <button type="button" data-key={primary ? "primary" : "secondary"} {...props}/>;
}

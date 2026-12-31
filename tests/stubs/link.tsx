import { useRouter } from "./navigation";

const Link = ({ onClick, ...props }: React.ComponentProps<"a">) => {
  const router = useRouter();
  return (
    <a
      {...props}
      onClick={(e) => {
        onClick?.(e);
        e.preventDefault();
        router.push(props.href!);
      }}
    />
  );
};

export default Link;

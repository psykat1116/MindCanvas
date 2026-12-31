import { ComponentType, lazy, Suspense } from "react";

const dynamic = <P extends object>(
  load: () => Promise<{ default: ComponentType<P> }>,
  { loading: Loading }: { loading?: ComponentType } = {}
) => {
  const Component = lazy(load) as unknown as ComponentType<P>;
  const Dynamic = (props: P) => (
    <Suspense fallback={Loading && <Loading />}>
      <Component {...props} />
    </Suspense>
  );
  return Dynamic;
};

export default dynamic;

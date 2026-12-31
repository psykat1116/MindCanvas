type ImageProps = React.ComponentProps<"img"> & { fill?: boolean };

const Image = ({ fill: _fill, alt = "", ...props }: ImageProps) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img alt={alt} {...props} />
);

export default Image;

import CanvasScene from "@/components/CanvasScene";

const Heroes = () => (
  <div className="mx-auto mt-16 w-full max-w-6xl animate-rise [animation-delay:300ms] sm:px-6 md:mt-20">
    <div className="canvas-dots flex justify-center overflow-hidden border-y bg-sidebar py-10 sm:rounded-2xl sm:border">
      <CanvasScene layout="wide" />
    </div>
  </div>
);

export default Heroes;

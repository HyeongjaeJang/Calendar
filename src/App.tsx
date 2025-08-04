import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

function App() {
  //States
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [mouseDown, setMouseDown] = useState<boolean>(false);
  const [selectors, setSelectors] = useState<
    { x: number; y: number; width: number; height: number; text?: string }[]
  >([]);
  const [dragBox, setDragBox] = useState<null | {
    x: number;
    y: number;
    width: number;
    height: number;
  }>(null);
  const [popover, setPopover] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState<string>("");

  //Refs
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const initialXRef = useRef<number | null>(null);
  const initialYRef = useRef<number | null>(null);

  const calculateBoxDimensions = (
    startX: number,
    startY: number,
    currentX: number,
    currentY: number,
  ) => {
    const width = Math.abs(currentX - startX);
    const height = Math.abs(currentY - startY);
    const left = Math.min(currentX, startX);
    const top = Math.min(currentY, startY);
    return { x: left, y: top, width, height };
  };

  const updateMousePosition = (e: MouseEvent) => {
    const newPosition = { x: e.clientX, y: e.clientY };
    setMousePosition(newPosition);

    if (
      mouseDown &&
      initialXRef.current !== null &&
      initialYRef.current !== null &&
      !popover
    ) {
      const boxDimensions = calculateBoxDimensions(
        initialXRef.current,
        initialYRef.current,
        newPosition.x,
        newPosition.y,
      );
      setDragBox(boxDimensions);
    }
  };

  const handleMouseDown = (e: MouseEvent) => {
    setMouseDown(true);
    initialXRef.current = e.clientX;
    initialYRef.current = e.clientY;
  };

  const handleMouseUp = () => {
    setMouseDown(false);

    if (
      initialXRef.current !== null &&
      initialYRef.current !== null &&
      !popover
    ) {
      const boxDimensions = calculateBoxDimensions(
        initialXRef.current,
        initialYRef.current,
        mousePosition.x,
        mousePosition.y,
      );

      if (boxDimensions.width > 10 && boxDimensions.height > 10) {
        setSelectors((prev) => [...prev, boxDimensions]);
        setPopover(true);
      }
    }

    setDragBox(null);
    initialXRef.current = null;
    initialYRef.current = null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Submitted:", inputValue);

    setSelectors((prev) => {
      const newSelectors = [...prev];
      const lastIndex = newSelectors.length - 1;
      if (lastIndex >= 0) {
        newSelectors[lastIndex].text = inputValue;
      }
      return newSelectors;
    });

    setPopover(false);
    setInputValue("");
  };

  useEffect(() => {
    window.addEventListener("mousemove", updateMousePosition);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", updateMousePosition);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [mouseDown, mousePosition]);

  return (
    <>
      <motion.div
        ref={cursorRef}
        animate={{
          x: mousePosition.x - 15,
          y: mousePosition.y - 15,
        }}
        transition={{ ease: "easeOut", duration: 0.1618 }}
        style={{
          position: "absolute",
          borderRadius: "50%",
          height: 30,
          width: 30,
          backgroundColor: "#333333",
          opacity: "80%",
          zIndex: 100,
          pointerEvents: "none",
        }}
      />
      {selectors.map((box, idx) => (
        <div
          key={idx}
          style={{
            position: "absolute",
            top: box.y,
            left: box.x,
            width: box.width,
            height: box.height,
            backgroundColor: "#1E90FF",
            borderRadius: "10px",
            opacity: 0.8,
            zIndex: 1,
            pointerEvents: "none",
            color: "white",
            padding: "4px",
            fontSize: "12px",
            overflowWrap: "break-word",
          }}
        >
          {box.text ? box.text : "Select an area"}
        </div>
      ))}
      {dragBox && (
        <motion.div
          style={{
            position: "absolute",
            backgroundColor: "#1E90FF",
            borderRadius: "10px",
            zIndex: 60,
            pointerEvents: "none",
          }}
          initial={{ opacity: 0 }}
          animate={{
            top: dragBox.y,
            left: dragBox.x,
            width: dragBox.width,
            height: dragBox.height,
            opacity: 0.6,
          }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        />
      )}
      <main className="cursor-none bg-[#212121] flex items-center justify-center h-screen w-full select-none">
        {!dragBox && popover && (
          <div className="relative top-0 w-full h-full bg-[#212121]/50 flex items-center justify-center z-20">
            <div className="absolute top-0 left-0 bg-white/20 blur-xl w-full h-full pointer-events-none" />
            <form
              onSubmit={handleSubmit}
              className="flex bg-white/10 p-6 rounded-lg shadow-lg gap-3"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="px-2 py-1 rounded border-2 border-gray-900/80 bg-white/90"
              />
              <button
                type="submit"
                className="bg-blue-500 text-white px-4 py-2 rounded"
              >
                click
              </button>
            </form>
          </div>
        )}
      </main>
    </>
  );
}

export default App;

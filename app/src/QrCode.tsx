import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { toQR } from "toqr";

/**
 * Renders a QR code for `value` using a pure-JS encoder (`toqr`) and a grid of
 * plain <View> nodes — no native SVG / image deps required. Each module is a
 * small square; the whole matrix is sized to `size` points.
 *
 * `toqr` returns a flat Uint8Array of 0/1 values of length n*n, where n is the
 * QR version dimension (21..177). We reconstruct the 2D grid from that.
 */
export function QrCode({ value, size = 240 }: { value: string; size?: number }) {
  const cells = useMemo(() => {
    const bytes = toQR(value);
    const n = Math.round(Math.sqrt(bytes.length));
    if (n * n !== bytes.length) return null;
    const moduleSize = Math.max(1, Math.floor(size / n));
    const arr: boolean[] = new Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) arr[i] = bytes[i] === 1;
    return { arr, n, moduleSize };
  }, [value, size]);

  if (!cells) return null;

  const inner = cells.n * cells.moduleSize;

  return (
    <View
      style={[
        styles.wrap,
        { width: inner + 16, height: inner + 16, padding: 8, backgroundColor: "#fff" },
      ]}
    >
      <View style={{ flexDirection: "row", flexWrap: "wrap", width: inner }}>
        {cells.arr.map((dark, i) => (
          <View
            key={i}
            style={{
              width: cells.moduleSize,
              height: cells.moduleSize,
              backgroundColor: dark ? "#000" : "#fff",
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 8,
    alignSelf: "center",
  },
});

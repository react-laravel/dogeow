import { describe, expect, it } from 'vitest'
import { downsampleBins, getBandEnergy, logBinIndex, smoothTowards } from '../audioData'
import { createPalette, paletteColor, rgbToHsl } from '../palette'
import { frameDecay } from '../frame'
import { isBeat } from '../drawPulse'

describe('audioData helpers', () => {
  it('downsamples bins by averaging each range', () => {
    const source = Uint8Array.from([0, 10, 20, 30, 40, 50, 60, 70])
    const target = new Uint8Array(4)

    expect(Array.from(downsampleBins(source, target))).toEqual([5, 25, 45, 65])
  })

  it('keeps data unchanged when target and source have the same length', () => {
    const source = Uint8Array.from([1, 2, 3])
    expect(Array.from(downsampleBins(source, new Uint8Array(3)))).toEqual([1, 2, 3])
  })

  it('computes normalized band energy', () => {
    const data = Uint8Array.from([255, 255, 0, 0])

    expect(getBandEnergy(data, 0, 0.5)).toBe(1)
    expect(getBandEnergy(data, 0.5, 1)).toBe(0)
    expect(getBandEnergy(new Uint8Array(0), 0, 1)).toBe(0)
  })

  it('maps display bands to unique, increasing bins within the useful range', () => {
    const indices = Array.from({ length: 48 }, (_, i) => logBinIndex(i, 48, 128))

    for (let i = 1; i < indices.length; i++) {
      expect(indices[i]).toBeGreaterThan(indices[i - 1])
    }
    expect(indices[0]).toBe(0)
    expect(indices[indices.length - 1]).toBeLessThan(128 * 0.72)
  })

  it('rises faster than it falls when smoothing', () => {
    expect(smoothTowards(0, 1, 0.5, 0.1)).toBeCloseTo(0.5)
    expect(smoothTowards(1, 0, 0.5, 0.1)).toBeCloseTo(0.9)
  })
})

describe('palette', () => {
  it('converts rgb to hsl', () => {
    expect(rgbToHsl(255, 0, 0)).toEqual({ hue: 0, saturation: 100, lightness: 50 })
    expect(rgbToHsl(0, 0, 255).hue).toBe(240)
  })

  it('lifts dark theme colors so they stay visible on the black fullscreen background', () => {
    const palette = createPalette('#23315e')

    expect(palette.lightness).toBeGreaterThanOrEqual(52)
    expect(palette.hue).toBeGreaterThan(200)
  })

  it('reads hsl theme colors and falls back for invalid input', () => {
    expect(createPalette('hsl(35 97% 55%)').hue).toBe(35)
    expect(createPalette('').hue).toBe(35)
  })

  it('builds hsla strings with hue / lightness shifts', () => {
    const palette = { hue: 350, saturation: 80, lightness: 60 }

    expect(paletteColor(palette, 0.5, 20, 10)).toBe('hsla(10.0, 80%, 70%, 0.500)')
    expect(paletteColor(palette, 2)).toBe('hsla(350.0, 80%, 60%, 1.000)')
  })
})

describe('animation helpers', () => {
  it('scales per-frame decay by elapsed time', () => {
    expect(frameDecay(0.5, 1 / 60)).toBeCloseTo(0.5)
    expect(frameDecay(0.5, 2 / 60)).toBeCloseTo(0.25)
    expect(frameDecay(0.5, 0)).toBeCloseTo(0.5)
  })

  it('detects bass beats only above the running average and after cooldown', () => {
    expect(isBeat(0.8, 0.5, 0)).toBe(true)
    expect(isBeat(0.8, 0.5, 0.1)).toBe(false)
    expect(isBeat(0.55, 0.5, 0)).toBe(false)
    expect(isBeat(0.2, 0.1, 0)).toBe(false)
  })
})

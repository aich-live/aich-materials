# Guide

## Choose the physical scale

A recipe covers one repeat. Its width and height are in metres. Divide the surface width and height
by those dimensions to get the number of repeats on each axis. A 3 m wall needs six repeats of a
0.5 m tile. Changing the pixel count changes detail while keeping the physical size fixed.

For a patterned floor start with a finish without joints. Add one joint width to each face dimension
to get its pitch. The [worked examples](./examples.md#worked-examples) show how to fit whole pitches
into a square. The layout seed controls staggering and tint independently of the finish seed.

## Read the channels

Samples start at the upper left. Flip vertically for bottom-left UV origins. Decode only base colour
as sRGB (IEC 61966-2-1:1999). The other maps hold linear data. Normals use wrapped slopes in physical
units with positive Y up. ORM packs occlusion, roughness and metalness into red, green and blue.

Height stores micrometres offset by 32768. For a normalized displacement sampler in metres,
use scale 0.065535 and bias −0.032768. The [API](./api.md) lists the buffer formats.

## File formats

The PNG encoder writes grayscale16 or RGBA8 as specified in
[ISO/IEC 15948:2004 §11.2.2](https://www.w3.org/TR/2003/REC-PNG-20031110/#11IHDR).
It uses [RFC 1951 §3.2.6 (1996)](https://www.rfc-editor.org/rfc/rfc1951#section-3.2.6)
fixed Huffman codes. See the [technique references][refs] for stochastic blending and material data.

## Limits

<!--@include: ../README.md#limits-->

[Changelog](./changelog.md)

<!--@include: ../README.md#sources-->

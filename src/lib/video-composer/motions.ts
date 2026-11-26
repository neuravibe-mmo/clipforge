// product image camera motion effects — based on the FFmpeg zoompan filter
// used for product showcase shots; keeps AI away from product images by substituting motion templates
import { interpolate } from "./easing";

export interface MotionConfig {
  name: string;
  label: string;
  labelVi?: string;
  description: string;
  descriptionVi?: string;
  // FFmpeg zoompan filter parameters
  getFilter: (width: number, height: number, duration: number) => string;
}

/** Get localized label for a motion config */
export function motionLabel(m: MotionConfig, locale: string): string {
  if (locale === "vi") return m.labelVi ?? m.label;
  return m.label;
}

/** Get localized description for a motion config */
export function motionDescription(m: MotionConfig, locale: string): string {
  if (locale === "vi") return m.descriptionVi ?? m.description;
  return m.description;
}

export const MOTIONS: Record<string, MotionConfig> = {
  zoom_in_slow: {
    name: "zoom_in_slow",
    label: "缓慢放大",
    labelVi: "Zoom vào từ từ",
    description: "从全景缓慢放大到商品细节",
    descriptionVi: "Zoom từ từ từ toàn cảnh vào chi tiết sản phẩm",
    getFilter: (w, h, d) => {
      const fps = 30;
      const frames = d * fps;
      const z = interpolate("on", frames, 1, 1.5, "easeOut"); // ease-out zoom in, decelerates to rest — more cinematic than linear
      return `zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${w}x${h}:fps=${fps}`;
    },
  },
  zoom_out_slow: {
    name: "zoom_out_slow",
    label: "缓慢缩小",
    labelVi: "Thu nhỏ từ từ",
    description: "从商品细节缓慢缩小到全景",
    descriptionVi: "Thu nhỏ từ từ từ chi tiết sản phẩm ra toàn cảnh",
    getFilter: (w, h, d) => {
      const fps = 30;
      const frames = d * fps;
      const z = interpolate("on", frames, 1.5, 1, "easeOut"); // ease-out zoom out
      return `zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${w}x${h}:fps=${fps}`;
    },
  },
  pan_left: {
    name: "pan_left",
    label: "左移",
    labelVi: "Pan trái",
    description: "镜头从右向左平移展示商品",
    descriptionVi: "Máy quay di chuyển từ phải sang trái để hiển thị sản phẩm",
    getFilter: (w, h, d) => {
      const fps = 30;
      const frames = d * fps;
      return `zoompan=z='1.3':x='iw/2-(iw/zoom/2)+on*(iw/zoom/${frames}*0.3)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${w}x${h}:fps=${fps}`;
    },
  },
  pan_right: {
    name: "pan_right",
    label: "右移",
    labelVi: "Pan phải",
    description: "镜头从左向右平移展示商品",
    descriptionVi: "Máy quay di chuyển từ trái sang phải để hiển thị sản phẩm",
    getFilter: (w, h, d) => {
      const fps = 30;
      const frames = d * fps;
      return `zoompan=z='1.3':x='iw/2-(iw/zoom/2)-on*(iw/zoom/${frames}*0.3)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${w}x${h}:fps=${fps}`;
    },
  },
  ken_burns: {
    name: "ken_burns",
    label: "肯伯恩斯",
    labelVi: "Ken Burns",
    description: "经典纪录片效果，缓慢放大同时轻微平移",
    descriptionVi: "Hiệu ứng phim tài liệu kinh điển, zoom chậm đồng thời dịch nhẹ",
    getFilter: (w, h, d) => {
      const fps = 30;
      const frames = d * fps;
      const z = interpolate("on", frames, 1, 1.3, "easeOut"); // ease-out zoom in + gentle pan
      // pan speed proportional to input width (0.00046·iw ≈ the old 0.5px/frame on a 1080-wide
      // canvas), so the motion reads the same at any canvas scale — including the composer's
      // 2x supersampled canvas — instead of halving/doubling with resolution
      return `zoompan=z='${z}':x='iw/2-(iw/zoom/2)+on*(iw*0.00046)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${w}x${h}:fps=${fps}`;
    },
  },
  bounce: {
    name: "bounce",
    label: "弹跳",
    labelVi: "Nảy vào",
    description: "商品从小到大弹入画面",
    descriptionVi: "Sản phẩm nảy từ nhỏ đến lớn vào khung hình",
    getFilter: (w, h, d) => {
      const fps = 30;
      const frames = d * fps;
      return `zoompan=z='if(lt(on,${Math.floor(frames * 0.3)}),1+on*0.02,if(lt(on,${Math.floor(frames * 0.5)}),1.6-(on-${Math.floor(frames * 0.3)})*0.01,1.4))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${w}x${h}:fps=${fps}`;
    },
  },
  static: {
    name: "static",
    label: "静止",
    labelVi: "Tĩnh",
    description: "画面定格，无运镜",
    descriptionVi: "Hình ảnh đứng yên, không chuyển động máy quay",
    getFilter: (w, h, d) => {
      const fps = 30;
      const frames = d * fps;
      return `zoompan=z='1':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${w}x${h}:fps=${fps}`;
    },
  },
};

// default motion: fallback when the specified motion key is invalid, preventing the clip from being silently dropped
export const DEFAULT_MOTION = "ken_burns";

// get the list of available motion effects
export function getMotionList(): MotionConfig[] {
  return Object.values(MOTIONS);
}

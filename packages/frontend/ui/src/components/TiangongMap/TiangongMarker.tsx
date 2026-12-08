import { onCleanup, useContext, createEffect, createTrackedEffect } from '../../utils/solidCompat';
import { MapContext } from '../MapContext';
import { TiangongMarkerProps } from './types';
export function TiangongMarker(props: TiangongMarkerProps) {
  const ctx = useContext(MapContext);
  let markerInstance: any = null;

  createTrackedEffect(() => {
    const map = ctx?.map();
    if (!map) return;

    if (!markerInstance) {
      const maplibregl = (window as any).maplibregl;
      if (!maplibregl) return;

      markerInstance = new maplibregl.Marker({
        color: props.color || '#14b8a6',
      })
        .setLngLat(props.position)
        .addTo(map);

      if (props.popup) {
        markerInstance.setPopup(new maplibregl.Popup({ offset: 25 }).setHTML(
          `<div class="p-1 font-bold text-gray-800">${props.popup}</div>`
        ));
      }

      if (props.onClick) {
        markerInstance.getElement().addEventListener('click', props.onClick);
      }
    } else {
      markerInstance.setLngLat(props.position);
    }
  });

  onCleanup(() => {
    if (markerInstance) {
      markerInstance.remove();
    }
  });

  return null;
}

import { useEffect, useMemo, useRef } from 'react';
import { findStationPath, nearestStation, movementKey } from './model.mjs';

export function useNeuralControls({ exploring, blocked, network, root, onInspect, onEscape }) {
  const callbacks = useRef({ onInspect, onEscape }); callbacks.current = { onInspect, onEscape };
  const controller = useMemo(() => ({
    position: [7, 1.4, 3], held: new Set(), travel: [], nearest: null,
    azimuth: .48, elevation: .68, distance: 25, exploring: false, blocked: false,
    // The opening view: where the pointer is, how far the visitor turned it, and how far they scrolled past.
    pointer: { x: 0, y: 0, clientX: 0, clientY: 0, active: false }, lean: { x: 0, y: 0 },
    spin: 0, spinSpeed: 0, dragging: false, depart: 0, hot: null,
    invalidate: () => {},
    clear() { this.held.clear(); },
    press(key, down) { if (down) { this.travel = []; this.held.add(key); } else this.held.delete(key); this.invalidate(); },
    zoom(delta) { this.distance = Math.max(13, Math.min(47, this.distance + delta)); this.invalidate(); },
    turn(x, seconds) { const angle = -x * .006; this.spin += angle; this.spinSpeed = Math.max(-2.5, Math.min(2.5, angle / Math.max(seconds, .008))); this.invalidate(); },
    orbit(x, y) { this.azimuth -= x * .005; this.elevation = Math.max(.38, Math.min(1.1, this.elevation + y * .003)); this.invalidate(); },
  }), []);
  controller.exploring = exploring; controller.blocked = blocked;
  useEffect(() => { if (blocked) controller.clear(); controller.invalidate(); }, [blocked, controller]);
  useEffect(() => {
    if (!exploring) { controller.clear(); controller.travel = []; controller.invalidate(); return; }
    const spawn = network.stations.find(n => n.id === 'project-churn') || network.stations.find(n => n.kind === 'project') || network.stations[0];
    controller.position = [spawn.position[0], spawn.position[1], spawn.position[2] + spawn.radius + 1.5];
    controller.distance = 25; controller.azimuth = .48; controller.elevation = .68;
    controller.nearest = spawn.id; controller.invalidate();
  }, [exploring, controller]);
  useEffect(() => {
    if (!exploring) return;
    const movement = ['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'];
    const keydown = event => {
      if (document.querySelector('dialog[open]')) return;
      if (event.key === 'Escape') { event.preventDefault(); callbacks.current.onEscape(); return; }
      if (event.target.closest('input,textarea,select,[contenteditable]')) return;
      if (controller.blocked || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = movementKey(event);
      if (movement.includes(key)) { event.preventDefault(); controller.press(key, true); }
      if ((key === 'e' || event.key === 'Enter') && event.target === root.current) {
        event.preventDefault(); const station = nearestStation(network.stations, controller.position); if (station) callbacks.current.onInspect(station.id);
      }
    };
    const keyup = event => controller.press(movementKey(event), false);
    const clear = () => controller.clear();
    document.addEventListener('keydown', keydown); document.addEventListener('keyup', keyup);
    window.addEventListener('blur', clear); document.addEventListener('visibilitychange', clear);
    return () => { controller.clear(); document.removeEventListener('keydown', keydown); document.removeEventListener('keyup', keyup); window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', clear); };
  }, [exploring, network, controller, root]);
  const travelTo = id => {
    const target = network.stations.find(n => n.id === id); if (!target) return;
    controller.clear();
    const from = nearestStation(network.stations, controller.position);
    const route = findStationPath(network, from?.id, id).slice(1);
    controller.travel = (route.length ? route : [id]).map(key => {
      const n = network.stations.find(item => item.id === key); return [n.position[0], n.position[1], n.position[2] + n.radius + 1.5];
    });
    controller.invalidate();
  };
  return { controller, travelTo };
}

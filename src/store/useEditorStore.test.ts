import useEditorStore from './useEditorStore';

describe('useEditorStore', () => {
  beforeEach(() => {
    useEditorStore.getState().resetProject();
  });

  it('adds and removes layers', () => {
    useEditorStore.getState().addLayer({
      type: 'text',
      text: 'Test',
      x: 0,
      y: 0,
      width: 100,
      height: 40,
      opacity: 1,
      rotation: 0,
      scale: 1,
      visible: true,
    });
    expect(useEditorStore.getState().layers).toHaveLength(1);
    const id = useEditorStore.getState().layers[0].id;
    useEditorStore.getState().removeLayer(id);
    expect(useEditorStore.getState().layers).toHaveLength(0);
  });

  it('splits segment at playhead', () => {
    useEditorStore.setState({
      duration: 10,
      currentTime: 5,
      segments: [{ id: 'a', startTime: 0, endTime: 10, label: 'Clip 1' }],
    });
    useEditorStore.getState().splitAtPlayhead();
    expect(useEditorStore.getState().segments).toHaveLength(2);
  });

  it('applies video filter', () => {
    useEditorStore.getState().setVideoFilter('grayscale');
    expect(useEditorStore.getState().videoFilter).toBe('grayscale');
  });
});

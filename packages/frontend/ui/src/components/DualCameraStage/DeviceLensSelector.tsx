import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { Select } from '../Select';
import type { CameraDeviceOption, CameraResolutionTier } from './types';

export interface DeviceLensSelectorProps {
  devices: CameraDeviceOption[];
  rearDeviceId: string;
  frontDeviceId: string;
  resolution: CameraResolutionTier;
  onRearDeviceChange: (deviceId: string) => void;
  onFrontDeviceChange: (deviceId: string) => void;
  onResolutionChange: (tier: CameraResolutionTier) => void;
  onRefreshDevices: () => void;
  refreshing?: boolean;
  onToggleStreams?: () => void;
  streamsActive?: boolean;
  class?: string;
}

const RESOLUTION_OPTIONS = [
  { value: '720p', label: '720p 标准' },
  { value: '1080p', label: '1080p 高清' },
  { value: '4k', label: '4K 超清原片' },
];

export function DeviceLensSelector(props: DeviceLensSelectorProps) {
  const deviceOptions = () => {
    const list = props.devices.map((d) => ({
      value: d.deviceId,
      label: d.label || '未命名摄像头',
    }));
    if (list.length === 0) {
      return [{ value: '', label: '未检测到可用摄像头' }];
    }
    return list;
  };

  return (
    <div class={['flex flex-col gap-2.5 rounded-xl border border-gray-200 bg-white p-3', props.class]}>
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-semibold text-gray-800 flex items-center gap-1.5">
          <i class="i-carbon-video-filled text-[var(--brand)]" />
          双摄镜头与高清直出配置
        </span>
        <div class="flex items-center gap-1.5">
          <IconButton
            size="sm"
            variant="ghost"
            icon="i-carbon-renew"
            title="刷新摄像头列表"
            loading={props.refreshing}
            onClick={props.onRefreshDevices}
          />
          {props.onToggleStreams && (
            <Button
              size="sm"
              variant={props.streamsActive ? 'soft' : 'primary'}
              onClick={props.onToggleStreams}
            >
              <i class={props.streamsActive ? 'i-carbon-stop-filled mr-1' : 'i-carbon-play-filled mr-1'} />
              {props.streamsActive ? '停止采集' : '开启双摄'}
            </Button>
          )}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        <Select
          size="sm"
          searchable={false}
          prefixIcon="i-carbon-camera"
          label="后置高清主摄"
          options={deviceOptions()}
          value={props.rearDeviceId}
          onChange={props.onRearDeviceChange}
          placeholder="选择后置/外接主镜头"
        />
        <Select
          size="sm"
          searchable={false}
          prefixIcon="i-carbon-user-avatar"
          label="前置同屏监看"
          options={deviceOptions()}
          value={props.frontDeviceId}
          onChange={props.onFrontDeviceChange}
          placeholder="选择前置监看镜头"
        />
        <Select
          size="sm"
          searchable={false}
          prefixIcon="i-carbon-hd"
          label="后置导出画质"
          options={RESOLUTION_OPTIONS}
          value={props.resolution}
          onChange={(v) => props.onResolutionChange(v as CameraResolutionTier)}
          placeholder="选择清晰度"
        />
      </div>
    </div>
  );
}

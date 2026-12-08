import { Button } from '../Button'

interface Props {
    isProUser: boolean
    isSaving: boolean
    isWallpaperSetting: boolean
    onShare: () => void
    onWallpaper: () => void
    onSave: () => void
}

export function XmProDoodleFooter(props: Props) {
    return (
        <div class="w-full flex items-center justify-between select-none">
            <div class="flex items-center gap-2">
                <i class="i-carbon-badge text-[var(--brand)] w-4 h-4" />
                <span class="text-xs text-[var(--text-secondary)]">
                    {props.isProUser ? '专业版尊享：所有高级导出和背景功能均已解锁！' : '尊享特权：所有增值服务20元统统开通。'}
                </span>
            </div>
            <div class="flex items-center gap-3">
                <Button variant="secondary" onClick={props.onShare}>
                    <i class="i-carbon-share w-3.5 h-3.5 mr-1" />
                    分享作画
                </Button>
                <Button variant="secondary" onClick={props.onWallpaper} disabled={props.isWallpaperSetting}>
                    <i class="i-carbon-screen w-3.5 h-3.5 mr-1" />
                    {props.isWallpaperSetting ? '设置中...' : '设为桌面背景'}
                </Button>
                <Button variant="primary" onClick={props.onSave} disabled={props.isSaving}>
                    <i class="i-carbon-save w-3.5 h-3.5 mr-1" />
                    {props.isSaving ? '正在保存...' : '保存作画'}
                </Button>
            </div>
        </div>
    )
}

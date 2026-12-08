import { describe, expect, it, afterEach } from 'vitest';
import {
  buildLocalWechatAvatarApiPath,
  configureLocalWechatAvatarUrlResolver,
  resolveLocalWechatAvatarDisplayUrl,
} from './localWechatAvatarUrl';

describe('localWechatAvatarUrl', () => {
  afterEach(() => configureLocalWechatAvatarUrlResolver(null));

  it('无注入时保留相对本机路径', () => {
    expect(resolveLocalWechatAvatarDisplayUrl('wxid_abc')).toBe('/api/avatar/wxid_abc');
    expect(buildLocalWechatAvatarApiPath('a@chatroom')).toBe('/api/avatar/a%40chatroom');
  });

  it('注入后转为绝对地址', () => {
    configureLocalWechatAvatarUrlResolver((p) => `http://127.0.0.1:42041${p}`);
    expect(resolveLocalWechatAvatarDisplayUrl('/api/avatar/wxid_x')).toBe(
      'http://127.0.0.1:42041/api/avatar/wxid_x',
    );
  });

  it('外链原样返回', () => {
    const url = 'https://wx.qlogo.cn/mmhead/foo/132';
    expect(resolveLocalWechatAvatarDisplayUrl(url)).toBe(url);
  });
});
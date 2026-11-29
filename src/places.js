/**
 * 校园地点词典：内置山东建筑大学烟台校区（默认）+ 济南本部楼栋坐标（高德实测）。
 * 搜索时优先命中本地词典，高德查不到的地点也能秒定位。
 */

export const CAMPUSES = [
  {
    id: 'yantai',
    name: '山东建筑大学（烟台校区）',
    short: '烟台校区',
    center: [121.120547, 37.652747],
    zoom: 16,
  },
  {
    id: 'jinan',
    name: '山东建筑大学（济南校本部）',
    short: '济南本部',
    center: [117.1858, 36.6827],
    zoom: 16,
  },
]

/** 地点词典：alias 用于模糊匹配。campus 对应 CAMPUSES[].id。 */
export const PLACES = [
  // 烟台校区（默认）
  { id: 'yt-campus', campus: 'yantai', name: '烟台校区', alias: ['烟台校区', '山东建筑大学烟台', '山建大烟台'], lng: 121.120547, lat: 37.652747 },
  // 济南本部（保留原词典）
  { id: 'lib', campus: 'jinan', name: '图书馆', alias: ['图书馆', '校图书馆'], lng: 117.18791, lat: 36.678666 },
  { id: 'gym', campus: 'jinan', name: '体育馆', alias: ['体育馆'], lng: 117.181561, lat: 36.686904 },
  { id: 'meiyuan', campus: 'jinan', name: '梅园（宿舍）', alias: ['梅园', '梅一', '梅二'], lng: 117.181256, lat: 36.684398 },
  { id: 'zhuyuan', campus: 'jinan', name: '竹园（宿舍）', alias: ['竹园', '竹一', '竹二'], lng: 117.182725, lat: 36.683375 },
  { id: 'liuyuan', campus: 'jinan', name: '榴园（宿舍）', alias: ['榴园'], lng: 117.18101, lat: 36.681398 },
  { id: 'yingyuan', campus: 'jinan', name: '樱园（宿舍）', alias: ['樱园', '樱二'], lng: 117.186925, lat: 36.684875 },
  { id: 'activity', campus: 'jinan', name: '大学生活动中心', alias: ['大学生活动中心', '活动中心', '大活'], lng: 117.181538, lat: 36.68228 },
  { id: 'xinanlou', campus: 'jinan', name: '西南楼', alias: ['西南楼', 'XA'], lng: 117.1814, lat: 36.6848 },
  { id: 'bowenguan', campus: 'jinan', name: '博文馆', alias: ['博文馆', '博文', '博学楼', '博学'], lng: 117.183, lat: 36.6852 },
]

/** 用别名或名称做本地匹配。 */
export function matchPlace(query) {
  const q = (query || '').replace(/\s+/g, '')
  if (!q) return null
  for (const p of PLACES) {
    if (p.name === q || (p.alias || []).includes(q)) return p
  }
  for (const p of PLACES) {
    for (const a of (p.alias || [])) { if (q.includes(a) || a.includes(q)) return p }
  }
  for (const p of PLACES) {
    if (q.includes(p.name) || p.name.includes(q)) return p
  }
  return null
}

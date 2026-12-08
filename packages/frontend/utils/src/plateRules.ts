export type PlateRegion = 'CN' | 'HK' | 'MO';

export interface CityPlateRule {
  letter: string;
  cityName: string;
}

export interface ProvincePlateMeta {
  code: string;
  short: string;
  name: string;
}

export interface ProvincePlateRule {
  code: string;
  name: string;
  short: string;
  cities: CityPlateRule[];
}

/** 中国大陆 31 省区市车牌简称元数据（不含港澳台） */
export const CN_PLATE_PROVINCES: readonly ProvincePlateMeta[] = [
  { code: '11', short: '京', name: '北京市' },
  { code: '12', short: '津', name: '天津市' },
  { code: '13', short: '冀', name: '河北省' },
  { code: '14', short: '晋', name: '山西省' },
  { code: '15', short: '蒙', name: '内蒙古' },
  { code: '21', short: '辽', name: '辽宁省' },
  { code: '22', short: '吉', name: '吉林省' },
  { code: '23', short: '黑', name: '黑龙江省' },
  { code: '31', short: '沪', name: '上海市' },
  { code: '32', short: '苏', name: '江苏省' },
  { code: '33', short: '浙', name: '浙江省' },
  { code: '34', short: '皖', name: '安徽省' },
  { code: '35', short: '闽', name: '福建省' },
  { code: '36', short: '赣', name: '江西省' },
  { code: '37', short: '鲁', name: '山东省' },
  { code: '41', short: '豫', name: '河南省' },
  { code: '42', short: '鄂', name: '湖北省' },
  { code: '43', short: '湘', name: '湖南省' },
  { code: '44', short: '粤', name: '广东省' },
  { code: '45', short: '桂', name: '广西' },
  { code: '46', short: '琼', name: '海南省' },
  { code: '50', short: '渝', name: '重庆市' },
  { code: '51', short: '川', name: '四川省' },
  { code: '52', short: '贵', name: '贵州省' },
  { code: '53', short: '云', name: '云南省' },
  { code: '54', short: '藏', name: '西藏' },
  { code: '61', short: '陕', name: '陕西省' },
  { code: '62', short: '甘', name: '甘肃省' },
  { code: '63', short: '青', name: '青海省' },
  { code: '64', short: '宁', name: '宁夏' },
  { code: '65', short: '新', name: '新疆' },
];

export const CN_PROVINCE_SHORTS: readonly string[] = CN_PLATE_PROVINCES.map((p) => p.short);

const rule = (letter: string, cityName: string): CityPlateRule => ({ letter, cityName });

/** 各省市车牌发牌机关代号映射 */
export const PLATE_RULES: Record<string, CityPlateRule[]> = {
  '11': [rule('A', '市辖区'), rule('B', '出租车'), rule('C', '市辖区'), rule('D', '市辖区'), rule('E', '市辖区'), rule('F', '市辖区'), rule('G', '郊区县'), rule('H', '市辖区'), rule('J', '市辖区'), rule('K', '市辖区'), rule('L', '市辖区'), rule('M', '市辖区'), rule('N', '市辖区'), rule('P', '市辖区'), rule('Q', '市辖区'), rule('R', '市辖区'), rule('Y', '郊区县')],
  '12': [rule('A', '市辖区'), rule('B', '市辖区'), rule('C', '市辖区'), rule('D', '市辖区'), rule('E', '出租车'), rule('F', '市辖区'), rule('G', '市辖区'), rule('H', '市辖区'), rule('J', '市辖区'), rule('K', '市辖区'), rule('L', '市辖区'), rule('M', '市辖区'), rule('N', '市辖区'), rule('Q', '市辖区'), rule('R', '市辖区')],
  '13': [rule('A', '石家庄'), rule('B', '唐山'), rule('C', '秦皇岛'), rule('D', '邯郸'), rule('E', '邢台'), rule('F', '保定'), rule('G', '张家口'), rule('H', '承德'), rule('J', '沧州'), rule('R', '廊坊'), rule('T', '衡水')],
  '14': [rule('A', '太原'), rule('B', '大同'), rule('C', '阳泉'), rule('D', '长治'), rule('E', '晋城'), rule('F', '朔州'), rule('H', '忻州'), rule('J', '吕梁'), rule('K', '晋中'), rule('L', '临汾'), rule('M', '运城')],
  '15': [rule('A', '呼和浩特'), rule('B', '包头'), rule('C', '乌海'), rule('D', '赤峰'), rule('E', '通辽'), rule('F', '鄂尔多斯'), rule('G', '呼伦贝尔'), rule('H', '兴安盟'), rule('J', '乌兰察布'), rule('K', '锡林郭勒盟'), rule('L', '巴彦淖尔'), rule('M', '阿拉善盟')],
  '21': [rule('A', '沈阳'), rule('B', '大连'), rule('C', '鞍山'), rule('D', '抚顺'), rule('E', '本溪'), rule('F', '丹东'), rule('G', '锦州'), rule('H', '营口'), rule('J', '阜新'), rule('K', '辽阳'), rule('L', '盘锦'), rule('M', '铁岭'), rule('N', '朝阳'), rule('P', '葫芦岛')],
  '22': [rule('A', '长春'), rule('B', '吉林'), rule('C', '四平'), rule('D', '辽源'), rule('E', '通化'), rule('F', '白山'), rule('G', '白城'), rule('H', '延边'), rule('J', '松原')],
  '23': [rule('A', '哈尔滨'), rule('B', '齐齐哈尔'), rule('C', '牡丹江'), rule('D', '佳木斯'), rule('E', '大庆'), rule('F', '伊春'), rule('G', '鸡西'), rule('H', '鹤岗'), rule('J', '双鸭山'), rule('K', '七台河'), rule('L', '绥化'), rule('M', '大兴安岭'), rule('N', '黑河')],
  '31': [rule('A', '市区'), rule('B', '市区'), rule('C', '郊区'), rule('D', '市区'), rule('E', '市区'), rule('F', '市区'), rule('G', '市区'), rule('H', '市区'), rule('J', '市区'), rule('K', '市区'), rule('L', '市区'), rule('M', '市区'), rule('N', '市区'), rule('R', '崇明/长兴/横沙')],
  '32': [rule('A', '南京'), rule('B', '无锡'), rule('C', '徐州'), rule('D', '常州'), rule('E', '苏州'), rule('F', '南通'), rule('G', '连云港'), rule('H', '淮安'), rule('J', '盐城'), rule('K', '扬州'), rule('L', '镇江'), rule('M', '泰州'), rule('N', '宿迁')],
  '33': [rule('A', '杭州'), rule('B', '宁波'), rule('C', '温州'), rule('D', '绍兴'), rule('E', '湖州'), rule('F', '嘉兴'), rule('G', '金华'), rule('H', '衢州'), rule('J', '台州'), rule('K', '丽水'), rule('L', '舟山')],
  '34': [rule('A', '合肥'), rule('B', '芜湖'), rule('C', '蚌埠'), rule('D', '淮南'), rule('E', '马鞍山'), rule('F', '淮北'), rule('G', '铜陵'), rule('H', '安庆'), rule('J', '黄山'), rule('K', '阜阳'), rule('L', '宿州'), rule('M', '滁州'), rule('N', '六安'), rule('P', '宣城'), rule('Q', '巢湖'), rule('R', '池州'), rule('S', '亳州')],
  '35': [rule('A', '福州'), rule('B', '莆田'), rule('C', '泉州'), rule('D', '厦门'), rule('E', '漳州'), rule('F', '龙岩'), rule('G', '三明'), rule('H', '南平'), rule('J', '宁德'), rule('K', '平潭')],
  '36': [rule('A', '南昌'), rule('B', '赣州'), rule('C', '宜春'), rule('D', '吉安'), rule('E', '上饶'), rule('F', '抚州'), rule('G', '九江'), rule('H', '景德镇'), rule('J', '萍乡'), rule('K', '新余'), rule('L', '鹰潭')],
  '37': [rule('A', '济南'), rule('B', '青岛'), rule('C', '淄博'), rule('D', '枣庄'), rule('E', '东营'), rule('F', '烟台'), rule('G', '潍坊'), rule('H', '济宁'), rule('J', '泰安'), rule('K', '威海'), rule('L', '日照'), rule('M', '莱芜'), rule('N', '德州'), rule('P', '聊城'), rule('Q', '临沂'), rule('R', '菏泽'), rule('U', '青岛增补'), rule('V', '潍坊增补'), rule('Y', '烟台增补')],
  '41': [rule('A', '郑州'), rule('B', '开封'), rule('C', '洛阳'), rule('D', '平顶山'), rule('E', '安阳'), rule('F', '鹤壁'), rule('G', '新乡'), rule('H', '焦作'), rule('J', '濮阳'), rule('K', '许昌'), rule('L', '漯河'), rule('M', '三门峡'), rule('N', '商丘'), rule('P', '周口'), rule('Q', '驻马店'), rule('R', '南阳'), rule('S', '信阳'), rule('U', '济源')],
  '42': [rule('A', '武汉'), rule('B', '黄石'), rule('C', '十堰'), rule('D', '荆州'), rule('E', '宜昌'), rule('F', '襄阳'), rule('G', '鄂州'), rule('H', '荆门'), rule('J', '黄冈'), rule('K', '孝感'), rule('L', '咸宁'), rule('M', '仙桃'), rule('N', '潜江'), rule('P', '天门'), rule('Q', '神农架'), rule('R', '恩施')],
  '43': [rule('A', '长沙'), rule('B', '株洲'), rule('C', '湘潭'), rule('D', '衡阳'), rule('E', '邵阳'), rule('F', '岳阳'), rule('G', '张家界'), rule('H', '益阳'), rule('J', '常德'), rule('K', '娄底'), rule('L', '郴州'), rule('M', '永州'), rule('N', '怀化'), rule('U', '湘西')],
  '44': [rule('A', '广州'), rule('B', '深圳'), rule('C', '珠海'), rule('D', '汕头'), rule('E', '佛山'), rule('F', '韶关'), rule('G', '湛江'), rule('H', '肇庆'), rule('J', '江门'), rule('K', '茂名'), rule('L', '惠州'), rule('M', '梅州'), rule('N', '汕尾'), rule('P', '河源'), rule('Q', '阳江'), rule('R', '清远'), rule('S', '东莞'), rule('T', '中山'), rule('U', '潮州'), rule('V', '揭阳'), rule('W', '云浮'), rule('X', '顺德'), rule('Y', '南海'), rule('Z', '港澳进入内地车')],
  '45': [rule('A', '南宁'), rule('B', '柳州'), rule('C', '桂林'), rule('D', '梧州'), rule('E', '北海'), rule('F', '防城港'), rule('G', '钦州'), rule('H', '贵港'), rule('J', '玉林'), rule('K', '百色'), rule('L', '贺州'), rule('M', '河池'), rule('N', '来宾'), rule('P', '崇左')],
  '46': [rule('A', '海口'), rule('B', '三亚'), rule('C', '三沙'), rule('D', '五指山'), rule('E', '洋浦'), rule('F', '儋州')],
  '50': [rule('A', '市区'), rule('B', '市区'), rule('C', '永川'), rule('D', '万州'), rule('E', '涪陵'), rule('F', '万盛'), rule('G', '黔江'), rule('H', '市区增补')],
  '51': [rule('A', '成都'), rule('B', '绵阳'), rule('C', '自贡'), rule('D', '攀枝花'), rule('E', '泸州'), rule('F', '德阳'), rule('H', '广元'), rule('J', '遂宁'), rule('K', '内江'), rule('L', '乐山'), rule('M', '资阳'), rule('Q', '宜宾'), rule('R', '南充'), rule('S', '达州'), rule('T', '雅安'), rule('U', '阿坝'), rule('V', '甘孜'), rule('W', '凉山'), rule('X', '广安'), rule('Y', '巴中'), rule('Z', '眉山')],
  '52': [rule('A', '贵阳'), rule('B', '六盘水'), rule('C', '遵义'), rule('D', '铜仁'), rule('E', '黔西南'), rule('F', '毕节'), rule('G', '安顺'), rule('H', '黔东南'), rule('J', '黔南')],
  '53': [rule('A', '昆明'), rule('C', '昭通'), rule('D', '曲靖'), rule('E', '楚雄'), rule('F', '玉溪'), rule('G', '红河'), rule('H', '文山'), rule('J', '普洱'), rule('K', '西双版纳'), rule('L', '大理'), rule('M', '保山'), rule('N', '德宏'), rule('P', '丽江'), rule('Q', '怒江'), rule('R', '迪庆'), rule('S', '临沧')],
  '54': [rule('A', '拉萨'), rule('B', '昌都'), rule('C', '山南'), rule('D', '日喀则'), rule('E', '那曲'), rule('F', '阿里'), rule('G', '林芝')],
  '61': [rule('A', '西安'), rule('B', '铜川'), rule('C', '宝鸡'), rule('D', '咸阳'), rule('E', '渭南'), rule('F', '汉中'), rule('G', '安康'), rule('H', '商洛'), rule('J', '延安'), rule('K', '榆林'), rule('U', '西安公交/出租')],
  '62': [rule('A', '兰州'), rule('B', '嘉峪关'), rule('C', '金昌'), rule('D', '白银'), rule('E', '天水'), rule('F', '武威'), rule('G', '张掖'), rule('H', '平凉'), rule('J', '酒泉'), rule('K', '庆阳'), rule('L', '陇南'), rule('M', '临夏'), rule('N', '甘南'), rule('P', '兰州新区')],
  '63': [rule('A', '西宁'), rule('B', '海东'), rule('C', '海北'), rule('D', '黄南'), rule('E', '海南州'), rule('F', '果洛'), rule('G', '玉树'), rule('H', '海西')],
  '64': [rule('A', '银川'), rule('B', '石嘴山'), rule('C', '吴忠'), rule('D', '固原'), rule('E', '中卫')],
  '65': [rule('A', '乌鲁木齐'), rule('B', '昌吉'), rule('C', '石河子'), rule('D', '奎屯'), rule('E', '博尔塔拉'), rule('F', '伊犁'), rule('G', '塔城'), rule('H', '阿勒泰'), rule('J', '克拉玛依'), rule('K', '吐鲁番'), rule('L', '哈密'), rule('M', '巴音郭楞'), rule('N', '阿克苏'), rule('P', '克孜勒苏'), rule('Q', '喀什'), rule('R', '和田')],
  '71': [rule('A', '台北市'), rule('B', '台中市'), rule('C', '基隆市'), rule('D', '台南市'), rule('E', '高雄市')],
  '81': [rule('A', '香港岛'), rule('B', '九龙'), rule('C', '新界')],
  '82': [rule('A', '澳门半岛'), rule('B', '氹仔')],
};

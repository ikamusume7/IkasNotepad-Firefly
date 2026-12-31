import type { FriendLink, FriendsPageConfig } from "../types/friendsConfig";

// 可以在src/content/spec/friends.md中编写友链页面下方的自定义内容

// 友链页面配置
export const friendsPageConfig: FriendsPageConfig = {
	// 页面标题，如果留空则使用 i18n 中的翻译
	title: "",

	// 页面描述文本，如果留空则使用 i18n 中的翻译
	description: "",

	// 是否显示底部自定义内容（friends.mdx 中的内容）
	showCustomContent: true,

	// 是否显示评论区，需要先在commentConfig.ts启用评论系统
	showComment: true,

	// 是否开启随机排序配置，如果开启，就会忽略权重，构建时进行一次随机排序
	randomizeSort: false,
};

// 友链配置
export const friendsConfig: FriendLink[] = [
	{
		title: "突触递质",
		imgurl:
			"/assets/images/friends/512.webp",
		desc: "游戏，艺术，哲学和一个搁浅的灵魂",
		siteurl: "https://post.tuclink.com",
		tags: ['Blog'],
		weight: 10, // 权重，数字越大排序越靠前
		enabled: true, // 是否启用
	},
	{
		title: "AULyPcのBlog",
		imgurl:
			"https://blog.aulypc0x0.online/favicon/favicon_amiya.webp",
		desc: "今日も生きててえらい ☁",
		siteurl: "https://blog.aulypc0x0.online",
		tags: ['Blog'],
		weight: 9, // 权重，数字越大排序越靠前
		enabled: true, // 是否启用
	},
	{
		title: "Kay's Blog",
		imgurl:
			"https://blog.kayxue.dev/avatar.jpg",
		desc: "The most beautiful things in the world are not seen or even heard, but are felt with the heart.",
		siteurl: "https://blog.kayxue.dev/",
		tags: ['Blog'],
		weight: 8, // 权重，数字越大排序越靠前
		enabled: true, // 是否启用
	},
	{
		title: "雨后初晴社",
		imgurl:
			"https://image.rainafter.cn/i/2025/03/08/67cbf3ae27bed.jpg",
		desc: "雨中，听雨声轻灵。雨后，赏水木清华。聆听这广阔天地，感受那动人瞬间。",
		siteurl: "https://www.rainafter.cn",
		tags: ['Blog'],
		weight: 7, // 权重，数字越大排序越靠前
		enabled: true, // 是否启用
	},
	{
		title: "Robin's blog",
		imgurl:
			"https://robin-tw.me/avatar.jpg",
		desc: "花束を",
		siteurl: "https://robin-tw.me/",
		tags: ['Blog'],
		weight: 6, // 权重，数字越大排序越靠前
		enabled: true, // 是否启用
	},
	{
		title: "Lanke's blog",
		imgurl:
			"https://gcore.jsdelivr.net/gh/Keduoli03/My_img@img/img/头像.jpg",
		desc: "请为一切不真实之物骄傲，因为我们高于这个世界！",
		siteurl: "https://blueke.top/",
		tags: ['Blog'],
		weight: 5, // 权重，数字越大排序越靠前
		enabled: true, // 是否启用
	},
	{
		title: "Sugar's blog",
		imgurl:
			"https://blog.sugar.moe/images/avatar.webp",
		desc: "回首向来萧瑟处，也无风雨也无晴。",
		siteurl: "https://blog.sugar.moe",
		tags: ['Blog'],
		weight: 4, // 权重，数字越大排序越靠前
		enabled: true, // 是否启用
	},
	{
		title: "MC_Kero的博客",
		imgurl:
			"https://tuchuang.mckero.top/touxiang.webp",
		desc: "MC_Kero的博客，有时候会写点文章",
		siteurl: "https://blog.mckero.com",
		tags: ['Blog'],
		weight: 3, // 权重，数字越大排序越靠前
		enabled: true, // 是否启用
	},
	{
		title: "LYEy_isine个人博客",
		imgurl:
			"https://tc-new.z.wiki/autoupload/f/UdxyOKhNTtcbZB7VCT3UgfISxQjrFcHo0MYIVlLsrJSyl5f0KlZfm6UsKj-HyTuv/20250906/NGik/460X460/103258286.png",
		desc: "花海无一日，少年踏自来",
		siteurl: "https://caiyifeng.top/",
		tags: ['Blog'],
		weight: 2, // 权重，数字越大排序越靠前
		enabled: true, // 是否启用
	},
	{
		title: "大磊の猫窝",
		imgurl:
			"https://q2.qlogo.cn/headimg_dl?dst_uin=2742291286&spec=5",
		desc: "一个技术宅的自我幻想",
		siteurl: "https://blog.zhyxulei.top",
		tags: ['Blog'],
		weight: 1, // 权重，数字越大排序越靠前
		enabled: true, // 是否启用
	},
	{
		title: "shyakocatの博客",
		imgurl:
			"https://shyakocat.github.io/fll.jpeg",
		desc: "The niece of time.",
		siteurl: "https://shyakocat.github.io",
		tags: ['Blog'],
		weight: 1, // 权重，数字越大排序越靠前
		enabled: true, // 是否启用
	},
];

// 获取启用的友链并进行排序
export const getEnabledFriends = (): FriendLink[] => {
	const friends = friendsConfig.filter((friend) => friend.enabled);

	if (friendsPageConfig.randomizeSort) {
		return friends.sort(() => Math.random() - 0.5);
	}

	return friends.sort((a, b) => b.weight - a.weight);
};

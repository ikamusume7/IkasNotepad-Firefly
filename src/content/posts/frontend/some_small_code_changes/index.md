---
title: "对Fuwari进行一些小的改动"
published: 2025-03-03
description: "字体、置顶文章、链接卡片、代码块标识图标"
image: "./images/おそろいの.webp"
tags: [Astro, Fuwari, 博客]
category: "前端"
draft: false
lang: ""
series: "改造博客"
seriesOrder: 5
---

> 封面图来源：[いのふとん(おそろいの)🔗](https://www.pixiv.net/artworks/68673127)

> TIP
> 
> 改动点包括替换默认字体、新增文章置顶功能、添加链接卡片以及增加代码块标识图标

## 一、字体

字体修改参考了 _《在Fuwari使用自定义字体》_ by AULyPc，感谢

<https://blog.aulypc0x0.online/posts/use_custom_fonts_in_fuwari/>

博主这里引入了两种粗细的`MiSans`字体

[MiSansMiSans Global 是由小米主导，联合蒙纳字库、汉仪字库共同打造的全球语言字体定制项目。这是一个庞大的字体家族，涵盖 20 多种书写系统，支持 600 多种语言，字符数量超过 10 万个。作为 Xiaomi HyperOS 系统默认字体，我们以简约/清晰，人文/易读，统一的视觉风格为基本原则出发，构建多语言信息体验一致性，旨在帮助为 Xiaomi HyperOS 提供互联的通用体验![favicon](https://www.google.com/s2/favicons?domain=hyperos.mi.com)hyperos.mi.com](https://hyperos.mi.com/font/zh/)

src\styles\main.css

```css
.collapsed {
    height: var(--collapsedHeight);
}

@font-face {
    font-family: 'MiSans';
    src: url('/fonts/MiSans-Normal.woff2') format('woff2');
    font-weight: 400;
    font-style: normal;
    font-display: swap;
}
@font-face {
    font-family: 'MiSans';
    src: url('/fonts/MiSans-Semibold.woff2') format('woff2');
    font-weight: 700;
    font-style: normal;
    font-display: swap;
}
```



tailwind.config.cjs

```js
/** @type {import('tailwindcss').Config} */
const defaultTheme = require("tailwindcss/defaultTheme")
module.exports = {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue,mjs}"],
  darkMode: "class", // allows toggling dark mode manually
  theme: {
    extend: {
      fontFamily: {
        sans: ["Roboto", "sans-serif", ...defaultTheme.fontFamily.sans],
        sans: ["MiSans"],
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
}
```



## 二、置顶文章

参考了[feat: add post pinning feature and fix icon dependencies](https://github.com/saicaca/fuwari/pull/317)

## 三、链接卡片

参考了[feat: add link-card feature](https://github.com/saicaca/fuwari/pull/324/commits)

## 四、代码块标识

这是一个`Expressive Code`的插件，增加代码块的语言标识图标

[GitHub - xt0rted/expressive-code-file-icons: Add Visual Studio Code file icons to Expressive Code framesAdd Visual Studio Code file icons to Expressive Code frames - xt0rted/expressive-code-file-icons![favicon](https://www.google.com/s2/favicons?domain=github.com)github.com![Add Visual Studio Code file icons to Expressive Code frames - xt0rted/expressive-code-file-icons](https://opengraph.githubassets.com/a7376b8192f80efdc8557c964305854ce00c2c87e3761133cddfa15f89a55bc1/xt0rted/expressive-code-file-icons)](https://github.com/xt0rted/expressive-code-file-icons)

这是博主的设置，修改样式后需**删除** 项目里的`📁.astro`，并**重启项目** 才能看到效果

astro.config.mjs

```js
import { pluginFileIcons } from "@xt0rted/expressive-code-file-icons";

export default defineConfig({
  // ...
  integrations: [
    // ...
    , expressiveCode({
    themes: ["catppuccin-frappe", "light-plus"],
    plugins: [pluginCollapsibleSections(), pluginLineNumbers(),
      pluginFileIcons({
        iconClass: "text-4 w-5 inline mr-1 mb-1",
        titleClass: ""
      })
    ],
  }),
  ]
})
```



> 提醒
> 
> 不过有些标识图标不适用双主题，比如 Astro  
> 下面是博主的临时解决办法（针对Astro）

src\components\widget\Comments.svelte

```svelte
import { AUTO_MODE, DARK_MODE } from '@constants/constants.ts'
import { onMount } from 'svelte'
import { writable } from 'svelte/store';
import { getStoredTheme } from '@utils/setting-utils.ts'
const mode = writable(AUTO_MODE)
onMount(() => {
  mode.set(getStoredTheme())
  updateAstroSvg()
})

function updateGiscusTheme() {
  const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  const iframe = document.querySelector('iframe.giscus-frame')
  if (!iframe) return
  iframe.contentWindow.postMessage({ giscus: { setConfig: { theme } } }, 'https://giscus.app')
}

function updateAstroSvg(){
  const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  const spans = document.querySelectorAll('figcaption > .title')
  spans.forEach(span => {
    if (!span || !span.innerHTML.includes('astro')) return

    const paths = span.querySelectorAll('svg > path')
    if (theme === 'dark'){
      paths[1].setAttribute('fill', '#fff')
    }
    else{
      paths[1].setAttribute('fill', '#000')
    }
  })
}

const observer = new MutationObserver(updateGiscusTheme)
observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

window.onload = () => {
  updateGiscusTheme()
  updateAstroSvg()
}
```



src\components\LightDarkSwitch.svelte

```svelte
onMount(() => {
  mode = getStoredTheme()

  if (mode === DARK_MODE) {
    document.documentElement.setAttribute("data-theme", "catppuccin-frappe");
  } else {
    document.documentElement.setAttribute("data-theme", "light-plus");
  }
  updateAstroSvg(mode)

  const darkModePreference = window.matchMedia('(prefers-color-scheme: dark)')
12 collapsed lines
  const changeThemeWhenSchemeChanged: Parameters<
    typeof darkModePreference.addEventListener<'change'>
  >[1] = e => {
    applyThemeToDocument(mode)
  }
  darkModePreference.addEventListener('change', changeThemeWhenSchemeChanged)
  return () => {
    darkModePreference.removeEventListener(
      'change',
      changeThemeWhenSchemeChanged,
    )
  }
})


function switchScheme(newMode: LIGHT_DARK_MODE) {
  mode = newMode
  setTheme(newMode)

  if (mode === DARK_MODE) {
    document.documentElement.setAttribute("data-theme", "catppuccin-frappe");
  } else {
    document.documentElement.setAttribute("data-theme", "light-plus");
  }
  updateAstroSvg(mode)
}

function updateAstroSvg(mode: LIGHT_DARK_MODE) {
  const spans = document.querySelectorAll('figcaption > .title')
  spans.forEach(span => {
    if (!span || !span.innerHTML.includes('astro')) return

    const paths = span.querySelectorAll('svg > path')
    if (mode === DARK_MODE){
      paths[1].setAttribute('fill', '#fff')
    }
    else{
      paths[1].setAttribute('fill', '#000')
    }
  })
}
```

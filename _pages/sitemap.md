---
layout: academic-home
title: "Sitemap"
permalink: /sitemap/
description: "Kuan Zhang’s profile, research experience, selected publications, and CV."
---

<h1 class="page-heading"><a href="{{ '/' | relative_url }}">Kuan Zhang</a> · Sitemap</h1>
<nav aria-label="Sitemap">
  <ul>
    {% for item in site.data.navigation.main %}
    <li>
      <a href="{{ item.url | relative_url }}">{{ item.title }}</a>
      {% if item.url == '/#publications' %}
      <ul>
        <li><a href="{{ '/#scaling-in-games' | relative_url }}">GameScaling – Scaling in Games</a></li>
        <li><a href="{{ '/#gamer' | relative_url }}">GAMER</a></li>
        <li><a href="{{ '/#gamedojo' | relative_url }}">GameDojo</a></li>
        <li><a href="{{ '/#survey' | relative_url }}">Towards Generalist Game Agents</a></li>
        <li><a href="{{ '/#video-arena' | relative_url }}">Video-Arena</a></li>
      </ul>
      {% endif %}
    </li>
    {% endfor %}
    <li><a href="{{ site.author.cv | relative_url }}">CV (PDF)</a></li>
  </ul>
</nav>

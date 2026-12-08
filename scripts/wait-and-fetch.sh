#!/bin/bash
# 等待 DataV 限流解除后运行边界爬取（最多等 50 分钟）
for i in $(seq 1 100); do
  code=$(curl -s -m 10 -o /dev/null -w "%{http_code}" "https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json")
  if [ "$code" = "200" ]; then
    echo "$(date +%H:%M:%S) 接口恢复，开始爬取"
    # 低速模式：降低并发靠脚本内 pool=3 与缓存，先跑起来
    node scripts/fetch-boundaries.mjs >> scripts/fetch-progress.log 2>&1
    echo "$(date +%H:%M:%S) 爬取结束，退出码 $?"
    tail -5 scripts/fetch-progress.log
    exit 0
  fi
  sleep 30
done
echo "$(date +%H:%M:%S) 等待超时，接口仍被限流"
exit 1

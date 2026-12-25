# 성탄절 디자인 원복

성탄절 디자인은 `codex/christmas-design` 브랜치에서 적용했습니다.
main 병합 커밋은 `a2cb23f`입니다.

성탄절 장식만 되돌리려면 main에서 다음 명령을 실행하고 변경 내용을 확인한 뒤 푸시합니다.

```sh
git switch main
git pull --ff-only origin main
git revert -m 1 a2cb23f
git push origin main
```

이후 추가된 변경과 충돌하면 충돌을 해결한 뒤 revert를 완료하세요.
성탄절 디자인을 다시 적용할 때는 해당 revert 커밋을 다시 revert합니다.

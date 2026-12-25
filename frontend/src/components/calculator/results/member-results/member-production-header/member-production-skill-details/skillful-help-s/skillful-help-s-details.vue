<template>
  <v-row no-gutters class="flex-center pb-1">
    <v-col cols="auto" class="flex-center flex-nowrap mx-4">
      <v-badge
        id="skillLevelBadge"
        :content="skillLevelBadgeText(effectiveSkillLevel, baseSkillLevel)"
        location="bottom center"
        color="subskillWhite"
        rounded="pill"
      >
        <v-img
          :src="mainskillImage(memberWithProduction.member.pokemon)"
          height="40px"
          width="40px"
          :alt="`Skillful Help S level ${effectiveSkillLevel}`"
          title="Skillful Help S"
        ></v-img>
      </v-badge>
      <div class="ml-2">
        <div class="flex-center">
          <span class="font-weight-medium text-center">{{
            MathUtils.round(memberWithProduction.production.skillProcs * timeWindowFactor, 1)
          }}</span>
          <v-img
            src="/images/misc/skillproc.png"
            height="24"
            width="24"
            alt="skill activations"
            title="skill activations"
          ></v-img>
        </div>
        <div class="flex-left">
          <span class="font-weight-light text-body-2 text-no-wrap font-italic text-center mr-1"
            >x{{ helpsPerProc }}</span
          >
          <v-img src="/images/unit/help.png" height="20" width="20" alt="Pokemon helps" title="Pokemon helps"></v-img>
        </div>
        <div class="flex-left">
          <span class="font-weight-light text-body-2 text-no-wrap font-italic text-center mr-1"
            >+{{ skillHelpsPerProc }}</span
          >
          <v-img
            src="/images/unit/skill_help.png"
            height="20"
            width="20"
            alt="skill activation chances"
            title="skill activation chances"
          ></v-img>
        </div>
      </div>
    </v-col>

    <v-col cols="auto" class="flex-center flex-column">
      <div class="flex-center">
        <v-img src="/images/unit/help.png" height="20" width="20" alt="Pokemon helps" title="Pokemon helps"></v-img>
        <span class="font-weight-medium text-no-wrap text-center ml-2"> {{ totalHelps }} total helps</span>
      </div>
      <div class="flex-center">
        <v-img
          src="/images/unit/skill_help.png"
          height="20"
          width="20"
          alt="skill activation chances"
          title="skill activation chances"
        ></v-img>
        <span class="font-weight-medium text-no-wrap text-center ml-2"> {{ totalSkillHelps }} total skill helps</span>
      </div>
    </v-col>
  </v-row>
</template>

<script lang="ts">
import { mainskillImage } from '@/services/utils/image-utils'
import { skillLevelBadgeText } from '@/services/utils/skill-display-utils'
import { useTeamStore } from '@/stores/team/team-store'
import type { MemberWithProduction } from '@/types/member/instanced'
import { MathUtils, SkillfulHelpS, compactNumber } from 'sleepapi-common'
import { defineComponent, type PropType } from 'vue'

export default defineComponent({
  name: 'SkillfulHelpDetails',
  props: {
    memberWithProduction: {
      type: Object as PropType<MemberWithProduction>,
      required: true
    }
  },
  setup() {
    const teamStore = useTeamStore()
    return { teamStore, skillLevelBadgeText, MathUtils, mainskillImage }
  },
  computed: {
    effectiveSkillLevel() {
      return this.memberWithProduction.production.skillLevel
    },
    baseSkillLevel() {
      return this.memberWithProduction.member.skillLevel
    },
    helpsPerProc() {
      return SkillfulHelpS.activations.helps.amount({ skillLevel: this.effectiveSkillLevel })
    },
    skillHelpsPerProc() {
      return SkillfulHelpS.activations.skillHelps.amount({ skillLevel: this.effectiveSkillLevel })
    },
    totalHelps() {
      return compactNumber(
        (this.memberWithProduction.production.skillValue['helps']?.amountToTeam ?? 0) * this.timeWindowFactor
      )
    },
    totalSkillHelps() {
      return compactNumber(
        (this.memberWithProduction.production.skillValue['skill helps']?.amountToTeam ?? 0) * this.timeWindowFactor
      )
    },
    timeWindowFactor() {
      return this.teamStore.timeWindowFactor
    }
  }
})
</script>

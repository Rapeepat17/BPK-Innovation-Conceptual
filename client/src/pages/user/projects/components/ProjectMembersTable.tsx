import type { ProjectDetailMember } from "../../../../types/userProject";

interface ProjectMembersTableProps {
  members: ProjectDetailMember[];
}

export default function ProjectMembersTable({
  members,
}: ProjectMembersTableProps) {
  return (
    <div className="space-y-2.5 pt-1">
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
        <svg
          className="h-4 w-4 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
        <span>รายชื่อสมาชิกทีมพัฒนาคุณภาพ ({members.length} คน)</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200/80">
        <table className="w-full min-w-[600px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <th className="px-4 py-2.5 font-semibold">ลำดับ</th>
              <th className="px-4 py-2.5 font-semibold">ชื่อ-นามสกุล</th>
              <th className="px-4 py-2.5 font-semibold">รหัสบุคลากร</th>
              <th className="px-4 py-2.5 font-semibold">ตำแหน่งในโครงการ</th>
              <th className="px-4 py-2.5 font-semibold">หน่วยงาน</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {members.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  ไม่มีข้อมูลสมาชิกโครงการ
                </td>
              </tr>
            ) : (
              members.map((member, idx) => (
                <tr
                  key={member.projectMemberId}
                  className="hover:bg-slate-50/60"
                >
                  <td className="px-4 py-2.5 text-slate-500">{idx + 1}</td>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">
                    {member.memberName}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">
                    {member.memberEmployeeId || "-"}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">
                    {member.memberPosition || "-"}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">
                    {member.memberDepartment || "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

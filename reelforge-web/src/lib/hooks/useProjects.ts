import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Project } from "@/types";

const LOCAL_PROJECTS_KEY = "reelforge.projects";

function readLocalProjects(): Project[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(LOCAL_PROJECTS_KEY);
    if (!stored) return [];
    return JSON.parse(stored).map((project: Project) => ({
      ...project,
      createdAt: new Date(project.createdAt),
      updatedAt: new Date(project.updatedAt),
    }));
  } catch {
    return [];
  }
}

function writeLocalProjects(projects: Project[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(projects));
}

export function createLocalProject(title: string, extras: Partial<Project> = {}) {
  const now = new Date();
  const project: Project = {
    id: crypto.randomUUID(),
    userId: "local-user",
    title: title.trim() || "Untitled Reel",
    status: "ready",
    thumbnailUrl: null,
    timelineJson: null,
    createdAt: now,
    updatedAt: now,
    ...extras,
  };
  writeLocalProjects([project, ...readLocalProjects()]);
  window.dispatchEvent(new CustomEvent("reelforge-projects-updated"));
  return project;
}

export function useProjects() {
  return useQuery<Project[]>({
    queryKey: ["projects"],
    queryFn: async () => {
      try {
        const { data } = await axios.get("/api/projects");
        const remoteProjects = data.map((project: Project) => ({
          ...project,
          createdAt: new Date(project.createdAt),
          updatedAt: new Date(project.updatedAt),
        }));
        return [...remoteProjects, ...readLocalProjects()];
      } catch {
        return readLocalProjects();
      }
    },
    staleTime: 5000,
  });
}

export function useProject(id: string) {
  return useQuery<Project>({
    queryKey: ["projects", id],
    queryFn: async () => {
      const localProject = readLocalProjects().find((project) => project.id === id);
      if (localProject) return localProject;
      try {
        const { data } = await axios.get(`/api/projects/${id}`);
        return {
          ...data,
          createdAt: new Date(data.createdAt),
          updatedAt: new Date(data.updatedAt),
        };
      } catch {
        const now = new Date();
        return {
          id,
          userId: "local-user",
          title: "Untitled Reel",
          status: "ready",
          thumbnailUrl: null,
          timelineJson: null,
          createdAt: now,
          updatedAt: now,
        };
      }
    },
    enabled: !!id,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (title: string) => {
      try {
        const { data } = await axios.post("/api/projects", { title });
        return data;
      } catch {
        return createLocalProject(title);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const localProjects = readLocalProjects();
      if (localProjects.some((project) => project.id === id)) {
        writeLocalProjects(localProjects.filter((project) => project.id !== id));
        return;
      }
      await axios.delete(`/api/projects/${id}`);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["projects"] });
      const previousProjects = queryClient.getQueryData(["projects"]);
      queryClient.setQueryData<Project[]>(["projects"], (old) =>
        old?.filter((p: Project) => p.id !== id)
      );
      return { previousProjects };
    },
    onError: (err, newTodo, context) => {
      queryClient.setQueryData(["projects"], context?.previousProjects);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}
